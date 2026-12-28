import {ASHLAR,at,CLOTH,EARTH,frame,IRON,PAVING,PLAIN,PLASTER,rect,within} from './kit.js'
import {props} from './props.js'
import {atlas,egyptian,figure} from './egypt.js'
import {temple} from './egyptTemple.js'

// The precinct of Amun-Re at Karnak. All places are metres along the axis of the temple, a to the east-south-east, and across it, c to the
// south, from the middle of the hypostyle hall. Outlines of today from OpenStreetMap, the rest from the plan of Mariette (1875); heights and
// dates from Digital Karnak (UCLA). Level 0 is the floor of the hall.
const AXIS=frame(0,0,117),P=(a,c)=>at(AXIS,a,c),axial=(x,z)=>[x*AXIS.ux+z*AXIS.uz,-x*AXIS.uz+z*AXIS.ux]
const pairs=s=>s.trim().split(/\s+/).map(p=>p.split(',').map(Number)),soft=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const LAKE=pairs('93.5,89.6 91.6,166.2 139.9,173.7 183.5,173.5 218.9,178.5 224.4,98.1 171.8,91.4')
// The Nile of today, and its arms beside the temple in the Middle Kingdom and later: [a, c] of their middle, after drill cores.
const NILE=pairs('-906,3800 -948,3711 -831,2911 -860,2625 -708,1471 -643,230 -714,-222 -665,-319 -644,-601 -802,-1068 -807,-1269 -912,-1632 -943,-1871 -863,-2965 -744,-3800 -1546,-3800 -1420,-2648 -1244,-1729 -1351,-936 -1196,259 -1174,665 -1188,1588 -1299,1882 -1332,2173 -1371,3800')
const WEST=pairs('-330,-1500 -190,-800 -70,-330 -38,-60 -28,110 -10,300 -60,640 -260,1300'),EAST=pairs('120,-1500 330,-800 430,-300 450,60 420,420 280,800 -60,1200'),LATE=pairs('260,-1500 480,-800 590,-300 610,60 580,420 430,800 60,1300')
const CANAL=pairs('-232,1 -345,1 -760,1'),MK=-1700,LEVEL=-4.4
const near=(line,a,c)=>{let d=1e9;for(let i=1;i<line.length;i++){const [p,q]=line[i-1],[r,s]=line[i],e=r-p,g=s-q,t=Math.max(0,Math.min(1,((a-p)*e+(c-q)*g)/(e*e+g*g)));d=Math.min(d,Math.hypot(p+e*t-a,q+g*t-c))}return d}
const ribbon=(line,w)=>{const side=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l*w,-(b[0]-a[0])/l*w]});return [...line.map((p,i)=>[p[0]+side[i][0],p[1]+side[i][1]]),...line.map((p,i)=>[p[0]-side[i][0],p[1]-side[i][1]]).reverse()]}
export function land(x,z,natural,year=2026){
  const [a,c]=axial(x,z),d=Math.hypot(a-60,c-60);let y=natural*soft(540,1000,d)
  const dig=(e,w)=>{y=Math.min(y,-7.5+soft(w-8,w+16,e)*(7.5+Math.max(0,y))+(e>w+16?1e3:0))}
  if(within(NILE,a,c))y=-9
  if(year<=MK){dig(near(WEST,a,c),56);dig(near(EAST,a,c),46);return y}
  if(year<1000){dig(near(LATE,a,c),40);dig(near(CANAL,a,c),13);dig(Math.max(Math.abs(a+284)-46,Math.abs(c-1)-46)+4,4)}
  if(within(LAKE,a,c))y=-6
  return y
}

// Rings of the towers on the ground: south or west tower, north or east tower.
const TOWERS={
  1:['-135.5,54.3 -124.6,54.4 -123.9,3.8 -134.7,3.8','-123.6,-3.4 -122.2,-58.4 -133.8,-58.5 -134.6,-3.6'],2:['-27.7,43.6 -27.9,5 -38.1,5.1 -37.9,43.7','-27.5,-53.5 -38.2,-54.5 -39.1,-4.4 -28,-4.2'],
  3:['37.3,45.7 36.8,5.1 27.7,5.2 28.1,45.9','36.9,-46.2 27.4,-46.2 27.4,-1.8 36.9,-1.8'],4:['52.8,4.4 51.9,46.6 58.3,46.7 59.2,4.5','60.2,-31.1 53.2,-31.3 52.4,-3.4 59.5,-3.3'],
  5:['75.4,2.6 74.4,46.9 81.6,47.1 82.5,2.7','83.2,-30.6 76.4,-30.8 75.6,-1.3 82.4,-1.1'],6:['90.6,13.9 90.3,27 93.8,27.1 94.1,14','95.4,-24.5 90.8,-24.6 90.6,-9.5 95.1,-9.4'],
  7:['2.7,120.6 29.9,120 29.7,108.3 2.5,108.8','65.4,120 65.2,107.1 36.3,107.7 36.6,120.6'],8:['33.3,158.9 11.7,159.5 11.9,167 33.4,166.4','37.5,166.5 59.8,165.8 59.5,158.1 37.3,158.7'],
  9:['40.9,240.7 15.4,243 16.4,253.8 41.8,251.4','47.3,239.6 48.4,251.4 77.3,248.6 76.2,236.9'],10:['56.5,347.5 56.1,340.3 23.3,342.5 23.7,349.3','62.5,339.9 62.9,347.1 92,345.5 91.5,337.9']}
// Houses of today around the ruins: a, c, turn from the axis, length, width.
const HOUSES='-209,51,175,23,10 -214,66,168,28,17 -229,183,16,39,20 -217,213,173,9,5 -257,66,85,7,5 -230,212,174,13,8 -221,230,96,20,11 -258,147,163,37,20 -241,197,80,8,6 352,-100,91,13,6 -270,116,170,6,5 -243,212,4,12,6 -235,229,94,17,15 -47,-270,101,31,18 134,-282,173,6,5 361,-122,87,28,12 -292,103,173,5,5 -222,-160,93,84,37 -103,-259,93,20,12 -116,-265,102,11,10 -270,228,4,20,12 -280,207,100,15,7 -256,256,86,25,18 -240,281,100,44,22 -65,-295,83,8,6 -102,-280,8,16,12 -274,236,179,11,11 -53,-302,175,14,9 -318,93,162,29,4 -252,276,14,9,5 136,435,161,6,5 -63,-303,89,8,6 -307,173,155,72,16 -260,275,107,8,5 -113,-286,93,16,7 -99,-294,10,16,7 -289,231,101,16,6 -299,209,9,9,6 -144,392,88,9,8 -152,392,88,8,4 -52,-321,88,14,10 -97,-307,101,18,13 -243,320,9,17,10 -136,-292,177,15,15 -270,-177,101,53,23 -122,-304,98,12,11 -286,-161,9,20,17 -115,-312,53,29,9 -315,-113,11,7,5 -211,-253,98,69,27 -271,-191,103,9,7 -70,-335,93,9,8 452,205,29,29,14 -242,-229,29,9,6 -331,210,178,13,7 -219,-253,124,12,7 -269,-200,17,23,13 461,185,116,31,25 -360,66,93,6,5 -144,-308,16,22,10 -257,-219,29,46,17 439,247,41,7,4 -133,-316,30,8,7 -108,-328,18,26,12 -319,249,3,15,7 -267,330,7,9,9 -190,403,98,13,12 -252,348,98,39,14 -312,265,92,18,14 -254,-227,123,9,4 -50,-352,86,13,9 -337,219,107,14,5 -231,-254,19,9,9 -131,-324,21,13,8 -266,339,6,6,6 -93,-341,7,11,6 -160,-309,97,49,18 -36,-359,94,8,7 -30,-363,16,22,10 -255,-237,3,9,7 484,151,17,21,20 -345,218,111,12,8 -205,406,111,32,10 491,134,20,22,14 -215,401,93,22,9 199,-357,96,6,4 -191,-301,105,31,17 -244,-258,23,13,9 -47,-367,98,10,7 -56,-366,8,7,6 -329,271,102,12,7 -105,-351,102,11,8 -266,-240,15,12,8 -27,-375,15,22,8 -332,268,101,36,12 -209,-294,111,12,9 -233,396,3,15,12 489,190,27,11,8 494,173,109,7,5 -330,282,179,9,9 492,182,25,14,8 -52,-378,7,11,9 -247,-272,17,33,11 -219,-296,101,12,9 -99,-364,9,15,10 -258,383,94,29,18 501,165,102,8,4 485,223,21,12,9 -259,-265,19,11,9 -229,-292,12,8,4 -249,395,169,6,5 516,53,10,17,10 -235,408,179,17,9 -334,290,78,6,6 -150,-347,106,19,14 518,30,96,10,6 -245,-283,16,14,9 501,194,111,14,9 -390,160,174,17,15 -45,-389,11,10,8 -210,-314,29,14,7 521,40,6,15,10 -198,443,87,52,15 509,168,16,10,8 -186,-331,15,29,16 -252,402,9,6,5 514,151,94,11,7 -325,318,2,8,5 -214,-314,109,26,9 -132,-363,97,32,12 -344,291,83,11,10 -55,-391,2,8,8 -363,255,93,14,6 -275,385,100,11,9 -367,-131,23,32,16 -65,-391,5,8,4 527,93,16,13,10 -340,306,178,20,16 -252,412,16,10,6 493,244,20,41,18 -234,428,174,16,14 530,28,97,13,6 -403,148,171,37,11 -382,-104,0,25,8 -144,-366,107,14,12 -177,-349,17,23,12 -206,-332,20,9,7 -403,162,83,15,5 -51,-401,103,9,9 534,85,98,28,12 -225,440,1,24,10 -243,-306,9,24,20 536,33,97,11,6 537,65,6,8,4 -338,323,104,6,5 -267,409,12,13,12 536,109,2,14,9 530,159,176,20,11 520,199,20,30,17 -217,-333,107,6,4 -90,-397,5,27,15 -125,-384,18,16,10 541,43,97,10,8 -382,251,105,11,5 515,218,54,28,6 -163,487,89,43,21 -223,-330,33,10,4 528,175,15,20,9 -209,460,100,12,10 -59,-408,90,29,13 514,226,15,17,9 -219,455,69,6,6 543,33,97,11,8 -391,235,103,12,10 -222,-335,26,5,5 -200,-350,109,22,11 511,240,29,12,10 -237,-325,30,27,17 -358,309,9,6,5 -416,165,83,12,8 532,185,107,17,14 523,216,15,12,9 -197,479,100,15,11 -252,441,92,8,6 -235,456,11,20,12 -207,477,101,13,8 -133,-400,103,37,18 -188,-373,102,16,8 557,111,22,12,8 -224,-352,13,35,21 -428,175,83,9,8 -98,-416,141,72,15 549,178,107,14,8 563,43,11,30,12 -370,323,102,11,10 -417,-105,177,31,11 538,223,121,16,15 533,240,119,12,8 549,197,111,22,15 -201,-376,101,17,8 -403,-150,17,37,10 563,141,9,34,13 -214,490,99,6,5 568,104,11,8,6 530,259,114,24,21 -164,-399,9,20,14 -380,320,97,60,18 -207,498,94,10,6 563,165,21,29,11 -398,-173,17,40,11 571,121,13,23,17 -192,-389,4,11,5 -42,-445,7,15,6 -413,265,105,9,8 502,326,25,34,15 562,180,105,5,5 543,244,119,11,8 575,14,7,16,8 -182,-397,102,10,8 -103,-431,96,9,6 569,155,5,16,11 -122,-425,166,14,10 -193,514,2,14,7 568,173,25,15,7 558,214,118,19,12 -136,-424,11,9,6 565,-74,179,30,19 -97,-439,106,8,6 -207,510,93,14,13 -113,-434,99,9,7 -200,-396,6,23,14 586,64,9,14,5 -104,-440,87,9,8 -419,278,111,18,13 -395,-206,110,13,5 -350,-272,106,20,18 576,-50,178,40,13 -59,-454,5,23,12 586,101,110,9,8 -164,-418,119,20,11 588,51,107,21,13 572,192,128,17,12 -432,260,16,32,9 -38,-462,100,16,12 -150,-428,27,14,9 521,325,13,7,6 587,134,105,17,8 -183,-414,105,18,10 -116,-443,10,34,15 -428,-158,16,14,9 594,83,9,13,8 -411,-193,19,18,14 530,315,16,15,9 594,92,9,12,7 -447,-112,0,25,12 578,-76,102,13,9 572,218,114,10,7 -146,-435,23,12,6 -432,274,116,15,11 -221,-399,3,21,18 -376,-256,11,55,16 590,159,16,24,14 -178,545,93,10,6 510,359,43,16,9 587,180,39,23,14 -198,-415,100,14,12 -362,-278,110,14,8 580,210,21,12,7 530,330,14,10,8 135,-477,95,10,6 520,348,126,19,13 -89,-462,93,22,16 87,-485,5,19,10 605,88,107,8,5 -142,-447,111,14,8 -179,-431,108,16,5 525,347,123,7,7 -371,-276,106,18,7 531,340,127,9,7 -149,567,2,15,12 -425,-197,104,12,8 -325,-332,101,31,14 -62,-476,14,28,23 603,146,5,23,9 543,325,135,18,8 152,-484,92,27,19 561,292,11,24,14 610,109,178,31,20 492,404,16,34,10 -102,-468,97,11,7 -452,268,14,16,13 -218,-418,9,19,15 27,612,151,24,7 181,-480,83,9,5 613,87,83,7,7 604,-44,8,15,10 65,-494,1,23,8 -364,-297,15,22,19 -379,-279,105,15,9 -299,-363,98,14,12 570,279,16,15,11 120,-493,95,7,4 557,310,15,23,12 -113,-469,103,26,20 612,133,1,14,10 600,-76,86,15,13 141,-491,10,15,8 -463,253,16,19,9 -469,-116,171,13,10 602,192,112,10,5 -162,-452,29,13,12 82,-498,3,8,8 -193,-438,104,27,8 -302,486,3,10,6 99,-498,177,17,8 607,-57,8,12,12 -412,-243,105,9,4 -153,-459,23,6,4 611,167,99,20,12 547,341,175,11,9 613,-43,105,11,4 556,326,4,15,14 604,205,16,11,7 73,-503,2,7,5 -389,-280,84,16,9 -87,-484,7,24,11 -443,-195,103,25,16 -47,-494,119,12,9 -152,583,3,14,12 608,196,119,10,8 611,188,24,7,6 -196,565,6,7,7 613,-70,107,13,8 109,-506,2,8,6 -174,-458,104,9,6 -199,-446,110,12,7 538,368,115,13,7 616,181,11,11,7 -62,-496,16,16,7 -211,-441,107,28,20 -317,487,10,14,5 620,-45,117,18,7 -465,282,102,8,5 -28,-504,105,18,10 -83,-493,19,9,7 -269,527,20,13,8 611,-94,117,23,14 96,-511,82,11,5 85,-512,96,13,10 -399,-283,110,14,8 -465,291,178,11,9 147,-507,175,22,9 125,-510,99,16,13 -329,-364,8,38,22 550,362,114,27,14 -460,-187,9,10,9 -136,-482,112,22,12 -486,-125,2,22,10 624,-60,19,9,8 -92,-497,23,7,7 631,-29,105,13,9 110,-516,106,9,5 164,-509,86,10,9 613,-110,11,9,6 -158,596,83,14,8 609,243,1,23,14 -412,-275,102,37,12 622,199,104,28,16 -283,527,16,39,13 595,283,12,28,9 625,-71,12,14,10 638,110,14,12,7 -38,-512,102,8,8 -46,-512,93,16,5 -22,-516,6,18,9 594,291,13,7,6 -441,-236,16,12,8 66,-522,95,22,12 0,639,3,10,7 -88,-503,19,9,4 -284,-410,101,66,21 -479,283,109,17,16 100,-522,27,12,4 -438,-244,11,10,4 -464,317,9,10,8 627,-83,14,17,7 -315,509,96,34,23 -170,598,88,11,6 613,252,16,10,8 89,-526,107,9,7 -107,-503,10,19,8 636,-55,19,9,9 488,463,86,14,11 585,325,92,38,23 -377,-335,102,16,11 625,-107,13,14,6 81,-529,86,11,6 649,86,129,16,10 541,401,103,13,8 -58,-518,14,10,5 638,179,17,10,9 569,359,14,15,11 -431,-268,98,33,9 645,-27,105,10,10 -505,235,23,10,8 638,-67,107,12,7 44,-532,14,27,12 -69,-518,0,10,7 651,110,99,13,12 -229,578,110,15,6 -317,-398,104,40,18 112,-531,101,15,13 -481,304,13,15,14 -168,608,7,10,7 -393,-324,4,20,6 634,-93,99,13,9 96,-533,9,13,5 628,-115,16,13,9 -340,500,94,38,21 -204,-474,104,35,14 -409,-308,22,8,7 -354,-369,102,25,12 -55,-525,14,8,8 651,139,31,14,14 619,271,7,22,16 628,248,115,19,10 -178,609,110,12,6 459,507,98,25,13 -220,590,106,17,15 83,-539,100,6,6'
const PALMS='-475,-94 -488,-96 -541,-30 -511,-48 -523,-29 -558,-21 -498,-28 -469,-28 -375,-72 -431,-67 -387,-82 -456,-67 -488,-54 -167,-195 -164,-179 -145,-183 -218,-130 -131,-176 -131,-149 -110,-151 -157,-129 -164,-139 -226,-112 -365,-27 -391,-27 -418,-27 -444,-28 -537,22 -511,22 -521,32 -550,48 -524,48 -493,31 -471,22 -511,50 -542,66 -498,50 -471,34 -485,50 -451,72 -383,53 -414,59 -392,49 -357,34 -328,24 -366,23 -409,54 -433,62 -408,33 -432,22 -125,-128 -108,-84 -83,-97 66,-182 87,-206 112,-204 78,-210 163,-203 20,-77 81,-67 301,-104 318,-58 301,-58 266,-57 238,-40 236,-13 130,39 259,-57 233,-47 245,-60 189,-30 137,-18 204,-60 318,-117 283,-142 287,-156 108,-61 -140,61 -162,121 -75,106 -96,114 -6,77 -56,109 -149,58 -166,53 -59,-22 -14,-65 -34,-69 -8,-89 -36,-80 -79,-59 -171,-14 -185,-12 -84,-74 -92,-76 -80,-94 -102,-80 -139,-60 -337,53 -363,60 -329,34 -393,63 -13,345 72,307 7,326 42,270 5,299 -151,343 4,266 -48,274 98,190 3,232 -52,269 -159,322 -171,335 12,138 1,167 73,141 -179,295 -163,283 71,183 227,97 236,82 290,80 231,51 273,41 232,75 286,16 308,-4 135,64 319,-39 322,-54 290,96 240,109 289,110 160,180 186,195 234,169 273,167 286,180 250,200 276,197 283,212 85,312 50,328 -13,364 -34,423 16,443 -5,533 23,581 56,545 201,870 38,915 -12,616 -32,615'

export function build(k,ground){
  const {roll}=k,art=egyptian(k),T=temple(k,ground,AXIS,art),{F,R,V,loose,block,bar,cornice,scenes,mass,between,broken,papyrus,tower,gate,obelisk,guard,colossus,mudwall,houses,palm,rubble,lathe}=T,{person}=props(k,ground)
  const LIME={ink:'#e2d1ac',kind:PLASTER},BARE={ink:'#cbb088',kind:ASHLAR},LIMESTONE={ink:'#ded6c2',kind:ASHLAR},GRANITE={ink:'#bb8773',kind:PLAIN},MUD={ink:'#a78a67',kind:PLASTER},CALCITE={ink:'#efe8d6',kind:PLAIN},DECK=['#d2c09a',PLAIN]
  const OLD=600,NEW=1700,ever=1e4,still=[NEW,ever]
  /** Draws for the years from one to another; name and text show when it is tapped. */
  const era=(from,to,look,draw,item)=>k.using({span:[from,to],...look,...item&&{item:{name:item[0],text:item[1]}}},draw)
  /** What stands since antiquity: painted then, bare today. */
  const both=(from,draw,item)=>{era(from,OLD,LIME,()=>draw(true),item);era(...still,BARE,()=>draw(false),item)}
  const every=(n,step,draw)=>{for(let i=0;i<n;i++)draw(i*step,i)}
  const jag=(n,low,high)=>Array.from({length:n},()=>low+roll()*(high-low))

  // The ground of the sacred enclosure is bare sand, with paved ways. Holes for the lake.
  const sand=(ring,y=.08,holes=[])=>k.using({loose:true},()=>k.lid(R(ring),y,holes.map(h=>R(h))))
  const YARD=[[-134,-58],[-126,-112],[-176,-114],[-176,-230],[74,-196],[332,-169],[332,326],[92,342],[23,346],[-79,348],[-182,356],[-178,130],[-182,108],[-130,104]]
  era(-376,ever,{ink:'#c9b48d',kind:EARTH},()=>sand(YARD,.08,[LAKE]))
  era(MK+1,-377,{ink:'#c9b48d',kind:EARTH},()=>sand([[-134,-62],[-20,-78],[48,-116],[258,-112],[290,-20],[262,214],[114,232],[112,350],[10,350],[2,150],[-20,74],[-60,104],[-94,100],[-134,60]],.08,[LAKE]))
  era(-1180,-377,{ink:'#c9b48d',kind:EARTH},()=>sand([[-126,222],[-66,222],[-66,350],[-126,350]]))
  era(-1352,-1320,{ink:'#c9b48d',kind:EARTH},()=>sand([[340,-76],[548,-76],[548,74],[340,74]]))
  era(-2100,MK,{ink:'#c3b28c',kind:EARTH},()=>sand([[62,-90],[130,-112],[262,-96],[272,30],[254,120],[140,142],[74,120],[58,20]]))
  era(MK+1,ever,{ink:'#bfa980',kind:EARTH},()=>{sand([[-224,-26],[-134,-24],[-134,28],[-224,28]],.06);sand([[23,346],[92,342],[110,420],[60,425]],.06);sand([[-116,350],[-79,350],[-84,560],[-122,560]],.06)})
  era(MK+1,ever,{ink:'#d3c19c',kind:PAVING},()=>{sand([[-206,-2.4],[-124,-2.4],[-124,3.6],[-206,3.6]],.16);sand([[-124,-2.4],[-40,-2.4],[-40,3.6],[-124,3.6]],.16)})
  for(const [from,to,line,w] of [[-2100,MK,WEST,70],[-2100,MK,EAST,60],[MK+1,1000,LATE,54],[MK+1,1000,CANAL,26]])era(from,to,{},()=>k.water(R(ribbon(line,w)),LEVEL))
  era(MK+1,1000,{},()=>k.water(R([[-336,-52],[-232,-52],[-232,54],[-336,54]]),LEVEL-.02))
  era(-2100,ever,{},()=>k.water(R(NILE),LEVEL-1.2))

  /** A great statue of a king, h metres high, on its base. */
  const giant=(a,c,turn,h,kind,ink,base=h*.1)=>{
    const g=F(a,c,turn),seat=kind==='seated',s=h/(seat?18.6:13),[x,z]=at(g,seat?-h*.18:-h*.02,0);k.solid(rect(frame(...at(g,seat?h*.05:h*.03,0),g.turn),h*(seat?.62:.42),h*.36),-.3,base)
    art.statue(figure(kind,{crown:'double',coarse:2.6}),[x,base,z],g.turn,s,{ink});if(!seat)k.solid(rect(frame(...at(g,-h*.12,0),g.turn),h*.06,h*.15),base,base+h*.62);else k.solid(rect(frame(...at(g,-h*.12,0),g.turn),h*.24,h*.29),base,base+h*.33)
  }

  /* The temple of the Middle Kingdom */
  era(-1950,OLD,{ink:'#eee6d2',kind:PLASTER},()=>{
    k.solid(rect(F(145,1.5),38.4,38.4),0,5,{holes:[R([[132,-15],[146,-15],[146,18],[132,18]])],top:DECK});cornice(rect(F(145,1.5),38.4,38.4),5,{h:1,painted:true})
    every(12,3.1,s=>{const c=-15.6+s;if(Math.abs(c-1.5)>2)k.box(F(124.6,c),1.1,1.1,0,4.6)});block(124,125.2,-17.5,20.5,4.6,5.6);block(125,127,-17.6,20.6,5,5.5)
    every(5,3.3,s=>{for(const c of [-13.4,16.4])k.box(F(133+s*.9,c),.9,.9,0,4)});for(const c of [-13.4,16.4])block(132,146,c-.5,c+.5,4,4.8)
    every(5,6.4,s=>{for(const a of [133.4,144.6])k.box(F(a,-11.3+s),.9,.9,0,4.8)})
    loose('#6d4b33',PLAIN,()=>block(125.7,125.9,.3,2.7,.1,3.6))
  },[['Temple of Senusret I','Tempel Sesostris’ I.'],['The first great temple of Amun, about 38 metres square and 6 metres high, of white limestone. It stood until late antiquity, when lime burners took it away. Only thresholds of granite are left on the bare square.','Der erste große Tempel des Amun, etwa 38 Meter im Quadrat und 6 Meter hoch, aus weißem Kalkstein. Er stand bis in die Spätantike, dann holten ihn die Kalkbrenner. Auf dem leeren Platz liegen nur noch Schwellen aus Granit.']])
  era(-1950,-1480,{ink:'#d9b48c',kind:PLASTER},()=>every(12,3.1,s=>{const c=-15.6+s;if(Math.abs(c-1.5)>2)colossus(123.6,c,180,4.3,'osiris',{base:0})}))
  const whiteChapel=(a,c)=>{block(a-3.4,a+3.4,c-3.4,c+3.4,0,1.1);every(4,1.93,s=>every(4,1.93,t=>k.box(F(a-2.9+s,c-2.9+t),.62,.62,1.1,3.7)));const g=rect(F(a,c),6.6,6.6);k.solid(g,3.7,4.6);cornice(g,4.5,{h:.8});for(const s of [-1,1])between(R([[a+s*3.4,c-.7],[a+s*3.4,c+.7],[a+s*6,c+.7],[a+s*6,c-.7]]),R([[a+s*3.4,c-.7],[a+s*3.4,c+.7],[a+s*3.5,c+.7],[a+s*3.5,c-.7]]),0,1.1)}
  const WHITE=[['White Chapel','Weiße Kapelle'],['A resting place for the bark of the god, built by Senusret I for his jubilee. Its blocks were found inside the third pylon and put together again in the open-air museum.','Eine Station für die Barke des Gottes, von Sesostris I. zu seinem Jubiläum erbaut. Ihre Blöcke fand man im dritten Pylon und setzte sie im Freilichtmuseum wieder zusammen.']]
  era(-1940,-1480,LIMESTONE,()=>whiteChapel(88,1.5),WHITE);era(1938,ever,LIMESTONE,()=>whiteChapel(-156,-143),WHITE)
  era(-1950,-1480,MUD,()=>{
    mudwall(R([[92,-74],[238,-74],[240,92],[92,92],[92,8]]),{thick:4,high:7,step:12});mudwall(R([[92,-6],[92,-74]]),{thick:4,high:7,step:12})
    // Rounded towers along the wall, as fortresses of the time have them.
    for(const [a,c] of [[92,-40],[92,-8],[92,10],[92,48],[128,-77],[165,-77],[202,-77],[242,-30],[242,14],[242,52],[128,95],[165,95],[202,95]])k.cone(...P(a,c),3.4,2.9,-.5,8,10)
    block(130,144,-60,-34,0,3.4);every(6,8,s=>block(172+s,178+s,-60,-46,0,3.2));every(5,10,s=>block(150+s,158+s,50,70,0,3.4))
  })
  era(-1950,-1480,LIMESTONE,()=>{block(17,34,-7,10,-7,.7);block(34,92,-1,4,-.4,.14);for(const c of [-5,8])obelisk(38,c,0,6,{foot:.5})},[['Landing place','Anlegestelle'],['The temple stood on an island. Boats came right up to it: the river ran where the great halls were built later.','Der Tempel stand auf einer Insel. Boote legten unmittelbar davor an: Der Fluss lief dort, wo später die großen Säle gebaut wurden.']])

  /* Pylons */
  const TOWERS_MID={7:33,8:35.4,9:44.5,10:59.6}
  const towers=(n,from,to,high,{masts,face=[-1,0],crown=1.9,look=LIME,windows}={},item)=>era(from,to,look,()=>TOWERS[n].forEach((t,i)=>{
    const ring=R(t),p=pairs(t),mid=p.reduce((m,q)=>[m[0]+q[0]/4,m[1]+q[1]/4],[0,0]),along=face[0]?1:0,edge=face[0]?Math.min(...p.map(q=>q[0])):Math.max(...p.map(q=>q[1])),wide=Math.max(...p.map(q=>q[along]))-Math.min(...p.map(q=>q[along]))
    tower(ring,0,high,{face,crown,masts:masts?Array.from({length:masts},(_,j)=>{const s=mid[along]+(masts>1?((j+.5)/masts-.5)*wide*(masts>2?.92:.8):0);return face[0]?[edge,s]:[s,edge]}):[]})
    // The king smites his enemies on both sides of the gate, below him rows of gods.
    const [u,v]=[Math.min(...p.map(q=>q[along])),Math.max(...p.map(q=>q[along]))],out=face[0]?[P(edge,u),P(edge,v)]:[P(u,edge),P(v,edge)],toGate=(face[0]?mid[1]<1:mid[0]<TOWERS_MID[n]),lean=.085
    const [L,Q]=[.06,.94].map(t=>[0,1].map(e=>out[0][e]+(out[1][e]-out[0][e])*t))
    if(!masts||masts<3){scenes(L,Q,high*.36,high*.86,toGate?['smiting','amun']:['-amun','-smiting'],{lean});scenes(L,Q,high*.06,high*.32,toGate?['king','amun','incense','horakhty','king','hathor']:['-hathor','-king','-horakhty','-incense','-amun','-king'],{lean})}
    else{scenes(L,Q,high*.72,high*.9,toGate?['king','amun','incense','horakhty']:['-horakhty','-incense','-amun','-king'],{lean});scenes(L,Q,high*.46,high*.7,toGate?['king','amunSeated','incense']:['-incense','-amunSeated','-king'],{lean});scenes(L,Q,high*.2,high*.43,toGate?['smiting','horakhty','king']:['-king','-horakhty','-smiting'],{lean});scenes(L,Q,high*.03,high*.17,toGate?['soldiers','bark']:['-bark','-soldiers'],{lean})}
  }),item)
  const ruin=(n,south,north,item,look=BARE)=>era(...still,look,()=>TOWERS[n].forEach((t,i)=>broken(R(t),0,[south,north][i],{lean:.075,deep:[south,north][i].length>6?2:1})),item)
  const I=[['First Pylon','Erster Pylon'],['The largest gate in Egypt, 113 metres wide, and the last: probably begun under Nectanebo I around 370 BCE and never finished. The ramp of mud brick on which its stones were hauled up still leans against the back.','Das größte Tor Ägyptens, 113 Meter breit, und das letzte: wohl um 370 v. Chr. unter Nektanebos I. begonnen und nie vollendet. Die Rampe aus Lehmziegeln, über die man die Steine hinaufzog, lehnt noch an der Rückseite.']]
  era(-380,ever,{ink:'#cdb289',kind:ASHLAR},()=>{
    broken(R(TOWERS[1][0]),0,[31.6],{lean:.075});broken(R(TOWERS[1][1]),0,[21.4,21.7,20.2],{lean:.075});gate(-134.4,-124.2,-4.6,4.8,0,24,{jamb:1.6,lintel:false})
  },I)
  era(-380,ever,{ink:'#2a221b',kind:PLAIN,loose:true},()=>{for(const s of [-1,1])for(const [y,o] of [[11.5,.98],[17.5,1.5]])every(4,s>0?11.5:12,t=>{const c=s>0?10+t:-11-t;const a=(s>0?-134.7-(c-3.8)*.0158:-134.6+(-c-3.6)*.0145)+.075*y;if(y<18)block(a-.03,a+.6,c-.8,c+.8,y,y+1.5)})})
  era(-370,ever,MUD,()=>{for(const [c,d,h] of [[14,38,13],[19,33,17]])between(R([[-124.4,c],[-124.4,d],[-104,d-1],[-104,c+1]]),R([[-124.4,c+1],[-124.4,d-1],[-118,d-3],[-118,c+3]]),0,h);between(R([[-124.4,-14],[-124.4,-34],[-112,-33],[-112,-15]]),R([[-124.4,-15],[-124.4,-33],[-121,-32],[-121,-16]]),0,8)},[['Building ramp','Baurampe'],['What is left of the ramps that carried the stones of the First Pylon.','Reste der Rampen, über die die Steine des Ersten Pylons kamen.']])
  const II=[['Second Pylon','Zweiter Pylon'],['Begun by Horemheb around 1300 BCE. Inside it lay thousands of small blocks from the temples of Akhenaten, whom he wanted forgotten. How high it was is not known.','Um 1300 v. Chr. von Haremhab begonnen. In seinem Inneren lagen Tausende kleiner Blöcke aus den Tempeln Echnatons, den er vergessen machen wollte. Seine einstige Höhe ist unbekannt.']]
  towers(2,-1310,OLD,30,{masts:4},II);era(-1310,OLD,LIME,()=>gate(-41,-27.4,-4.6,5.4,0,29,{sill:23}),II)
  ruin(2,[9,14,17,18,17,15],[6,9,13,14,11,7],II);era(...still,BARE,()=>{gate(-41,-29,-4.6,5.4,0,17,{lintel:false,jamb:2})})
  era(-1270,ever,GRANITE,()=>{for(const [c,h] of [[-6.6,11],[7.4,11]])k.using(GRANITE,()=>giant(-43.8,c,180,h,'standing',GRANITE.ink,1.2))},[['Colossi of Ramesses II','Kolosse Ramses’ II.'],['Statues of red granite before the gate, about 11 metres high, one with his daughter at his feet.','Statuen aus rotem Granit vor dem Tor, etwa 11 Meter hoch, eine mit der Tochter zu seinen Füßen.']])
  const III=[['Third Pylon','Dritter Pylon'],['The gate of Amenhotep III, then the front of the temple. He filled it with the blocks of older shrines, among them the White Chapel.','Das Tor Amenophis’ III., damals die Front des Tempels. Er füllte es mit den Blöcken älterer Kapellen, darunter die Weiße Kapelle.']]
  towers(3,-1370,-1292,28,{masts:4},III);towers(3,-1291,OLD,28,{},III);era(-1370,OLD,LIME,()=>{gate(27.4,37.2,-3,6.4,0,24,{sill:18})},III);ruin(3,[7,9,8,5,4,6],[5,8,7,9,6,3],III)
  // The vestibule between the tall columns.
  era(-1370,-1292,LIME,()=>{for(const c of [-13,16])block(14,27.6,c-1.2,c+1.2,0,14)})
  const IV=[['Fourth Pylon','Vierter Pylon'],['Thutmose I gave the temple this front around 1500 BCE, 23 metres high, of sandstone cased in white limestone.','Thutmosis I. gab dem Tempel um 1500 v. Chr. diese Front, 23 Meter hoch, aus Sandstein mit weißem Kalkstein verkleidet.']]
  towers(4,-1500,-1371,23.5,{masts:2},IV);towers(4,-1370,OLD,23.5,{},IV);era(-1500,OLD,LIME,()=>gate(52.6,59.4,-4,5,0,20,{sill:15}),IV);ruin(4,[3,4,6,5,2,1.5],[5,6,4,3,2,1],IV)
  const V_=[['Fifth Pylon','Fünfter Pylon'],['The second gate of Thutmose I. Between it and the fourth lay a hall with gilded columns, in which Hatshepsut set up her two obelisks.','Das zweite Tor Thutmosis’ I. Zwischen ihm und dem vierten lag ein Saal mit vergoldeten Säulen, in den Hatschepsut ihre zwei Obelisken stellte.']]
  towers(5,-1500,OLD,18,{},V_);era(-1500,OLD,LIME,()=>gate(75.4,82,-1.8,3.2,0,15,{sill:11}),V_);ruin(5,[4,6,7,5,3,2],[6,8,9,7,4,3],V_)
  towers(6,-1450,OLD,11,{crown:1.2});ruin(6,[3,2.6],[4,3.2,2]);era(-1450,ever,GRANITE,()=>{gate(90.8,94.6,-3.5,7,0,6.4,{lintel:false,jamb:1.6})})
  const south=[['Southern way','Südliche Prozessionsstraße'],['Four pylons lead from the temple of Amun to the south, towards the temple of his wife Mut and to Luxor.','Vier Pylone führen vom Tempel des Amun nach Süden, zum Tempel seiner Gemahlin Mut und nach Luxor.']]
  towers(7,-1450,OLD,24,{masts:1,face:[0,1]},south);towers(8,-1465,OLD,21,{masts:2,face:[0,1]},south);towers(9,-1310,OLD,26,{masts:2,face:[0,1]},south);towers(10,-1310,OLD,21,{masts:2,face:[0,1]},south)
  for(const [from,a0,a1,c0,c1,h,sill] of [[-1450,29.2,37,108.4,120.2,20,14.5],[-1465,32.6,38.2,158.8,166.4,18,13],[-1310,40.4,48.4,240,251.2,22,16],[-1310,55.6,63.6,340.2,347.2,19,14]])era(from,OLD,LIME,()=>gate(a0,a1,c0,c1,0,h,{sill,across:true}),south)
  ruin(7,[6,8,9,7,5,3],[5,9,11,10,7,4],south);era(...still,BARE,()=>TOWERS[8].forEach((t,i)=>broken(R(t),0,i?[17,18,18,17.4,14,9]:[13,16,18,18,17.4,17],{lean:.08})),south);era(...still,BARE,()=>gate(32.8,38,159,166.2,0,16,{sill:13,across:true,crown:0.02}),south)
  era(...still,BARE,()=>TOWERS[9].forEach((t,i)=>broken(R(t),0,i?[4,6,8,7,5,3]:[21,24,25.4,26,25.4,22],{lean:.08})),south);ruin(10,[2,3,5,4,6,8],[9,5,3,4,2,2],south);era(...still,GRANITE,()=>gate(55.8,63.4,341,346.6,0,15,{sill:12.6,across:true,crown:1}),south)
  era(-1450,ever,GRANITE,()=>{for(const [a,h] of [[26.5,11],[39.5,10]])giant(a,123.6,90,h,'standing',GRANITE.ink)});era(-1465,ever,LIMESTONE,()=>{for(const a of [17,26.5,44.5,53])giant(a,171,90,9.6,'seated',LIMESTONE.ink,.8)});era(-1310,OLD,LIMESTONE,()=>{for(const a of [51,68])giant(a,351.5,90,11,'standing',LIMESTONE.ink)})
  era(-1450,OLD,GRANITE,()=>{for(const a of [20,46])obelisk(a,125.5,0,28,{foot:1.8})},[['Obelisks of Thutmose III','Obelisken Thutmosis’ III.'],['Of this pair one stands in Istanbul today, on the old racecourse, without its lower part.','Einer der beiden steht heute in Istanbul auf der alten Rennbahn, ohne sein unteres Stück.']])
  // The walls that join the southern gates to courts.
  const walls=[['8.4,303.2 2.2,159',10],['8.4,303 24,342',10],['5.9,160.5 8.2,120.4',11],['58.5,120.1 57,158',11],['54.4,56 56,107.3',10],['13.4,56.4 13.2,93',10],['13.2,93 8,108.5',10],['60,166 76,237',10],['78,248 90,338',10]]
  era(-1450,OLD,LIME,()=>walls.slice(2,7).forEach(([l,h])=>{const [p,q]=R(l);bar(p,q,2,0,h);bar(p,q,2.9,h,h+.7)}));era(-1310,OLD,LIME,()=>[...walls.slice(0,2),...walls.slice(7)].forEach(([l,h])=>{const [p,q]=R(l);bar(p,q,2,0,h);bar(p,q,2.9,h,h+.7)}))
  era(...still,BARE,()=>walls.slice(0,7).forEach(([l])=>{const [p,q]=R(l),n=Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/7);for(let i=0;i<n;i++){const m=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];bar(m(i/n),m((i+1)/n),1.9,0,2.5+roll()*4.5)}}))

  /* The great hypostyle hall */
  const HALL=[['Great Hypostyle Hall','Großer Säulensaal'],['134 columns stand in 5,000 square metres. The twelve of the middle are 21 metres high and carry flowers more than 5 metres wide; the 122 at the sides end in buds. Light fell only through the stone grilles below the raised roof. Sety I built it, Ramesses II finished it.','134 Säulen stehen auf 5000 Quadratmetern. Die zwölf der Mitte sind 21 Meter hoch und tragen über 5 Meter breite Blüten; die 122 an den Seiten enden in Knospen. Licht fiel nur durch die Steingitter unter dem erhöhten Dach. Sethos I. baute ihn, Ramses II. vollendete ihn.']],ROWS=[-22.3,-17,-11.8,-6.7,.4,5,10,15,20.3]
  both(-1290,painted=>{
    for(const s of [-1,1]){
      every(6,7.45,a=>papyrus(...P(-22.5+a,s*5),1.72,0,22.4,{open:true,n:14,painted}))
      every(7,5.4,(c,i)=>ROWS.forEach(a=>{if(i||a<14)papyrus(...P(a,s*(13.6+c)),1.36,0,14.4,{n:9,painted})}))
      bar(P(-27.4,s*5),P(18,s*5),2.4,22.4,23.9);every(7,5.4,(c,i)=>bar(P(-27.4,s*(13.6+c)),P(i?27.4:13,s*(13.6+c)),2,14.4,15.9))
    }
  },HALL)
  // The raised middle: a wall with eleven windows on either side.
  const lights=(s,from,to,grille)=>{
    const c=s*13.6,n=Math.round((to-from)/5),e=(to-from)/n,open=side=>Array.from({length:n},(_,i)=>[P(from+(i+.5)*e,c+side*.8),17,'rect',e-1.5,5,.8,'open'])
    k.solid(rect(F((from+to)/2,c),to-from,1.6),15.9,23.9,{openings:[...open(1),...open(-1)]})
    if(grille)k.using({loose:'roof'},()=>every(n,e,(a,i)=>{if(!grille(i))return;for(let j=0;j<6;j++)k.box(F(from+a+.75+(j+.5)*(e-1.5)/6,c),.26,.5,17,22);k.box(F(from+a+e/2,c),e-1.5,.52,19.2,19.8)}))
  }
  era(-1290,OLD,LIME,()=>{
    for(const s of [-1,1]){lights(s,-27.4,27.4,()=>true);const [p,q]=[s*14.4,s*51].sort((a,b)=>a-b);k.using({loose:'airy'},()=>block(-27.4,27.4,p,q,15.9,16.6,{top:DECK}))}
    k.using({loose:'airy'},()=>block(-27.4,27.4,-14.4,14.4,23.9,24.8,{top:DECK}));cornice(rect(F(0,0),54.8,28.8),24.4,{h:1.4,painted:true})
    for(const s of [-1,1]){const g=rect(F(0,s*52.6),56,3.4);k.solid(g,0,17,{openings:[[P(3,s*54.3),.1,'rect',3.6,7,1.2,'door']]});cornice(g,16.8,{h:1.5,painted:true})}
  },HALL)
  era(-1290,OLD,LIME,()=>{
    for(const s of [-1,1]){
      const face=(a0,a1,c)=>s>0?[P(a1,c*s),P(a0,c*s)].reverse():[P(a1,c*s),P(a0,c*s)]
      scenes(...face(-27,27,54.35),.6,8,s<0?['chariot','hittites','fortress']:['hittites','-chariot','soldiers']);scenes(...face(-27,27,54.35),8.4,15.6,['-amunSeated','king','-asiatics','smiting','-nubians'])
      const inner=s>0?[P(-27,50.75),P(27,50.75)].reverse():[P(-27,-50.75),P(27,-50.75)].map(x=>x);scenes(...(s>0?[inner[1],inner[0]].reverse():inner),1,6,['king','-amun','bark','incense','-horakhty']);scenes(...(s>0?inner:inner),6.6,12.6,['king','-amunSeated','incense','-hathor'])
    }
  })
  era(...still,BARE,()=>{lights(1,-22,13,i=>i>1);lights(-1,-6,10,()=>false);broken(R([[-28,-54.4],[28,-54.4],[28,-50.8],[-28,-50.8]]),0,[9,11,13,14,13,12,10,11,9,8],{lean:.02});broken(R([[-28,51],[28,51],[28,54.6],[-28,54.6]]),0,[12,14,15,15,14.4,13,12,13,10,7],{lean:.02});every(4,5.4,c=>block(-27,-12,19+c-2.2,19+c+2.2,15.9,16.6))},HALL)
  era(-1370,-1292,LIME,()=>{for(const s of [-1,1]){every(6,7.45,a=>papyrus(...P(-22.5+a,s*5),1.72,0,22.4,{open:true,n:14,painted:true}));bar(P(-27.4,s*5),P(27,s*5),2.4,22.4,23.9)}},[['Tall columns','Hohe Säulen'],['Twelve columns stood before the Third Pylon before the hall was built around them. Whether Amenhotep III or Sety I set them up is debated.','Zwölf Säulen standen vor dem Dritten Pylon, ehe der Saal um sie gebaut wurde. Ob Amenophis III. oder Sethos I. sie aufstellte, ist umstritten.']])

  /* Obelisks */
  const pair=(from,to,a,c,h,item,cut)=>era(from,to,GRANITE,()=>{for(const s of [-1,1])obelisk(a,s*c,0,h,{foot:1.6,cut:cut?.(s)??1})},item)
  const THUT=[['Obelisks of Thutmose I','Obelisken Thutmosis’ I.'],['The first great pair before the temple, about 20 metres of red granite from Aswan. One still stands.','Das erste große Paar vor dem Tempel, rund 20 Meter roter Granit aus Assuan. Einer steht noch.']]
  pair(-1495,OLD,44.4,5,19.6,THUT);era(...still,GRANITE,()=>{obelisk(44.4,5,0,19.6,{tip:'#b57a66'});k.box(F(44.4,-5),2.6,2.6,0,1.6)},THUT)
  const HAT=[['Obelisks of Hatshepsut','Obelisken der Hatschepsut'],['Two needles of nearly 30 metres, cut and raised in seven months, says the inscription. One stands, still the tallest in Egypt. Thutmose III later walled them in up to the roof.','Zwei Nadeln von fast 30 Metern, laut Inschrift in sieben Monaten gebrochen und aufgerichtet. Eine steht noch, die höchste in Ägypten. Thutmosis III. ließ sie später bis zum Dach ummauern.']]
  pair(-1457,OLD,68.8,11,28.6,HAT);era(...still,GRANITE,()=>{obelisk(68.8,-11,0,28.6,{tip:'#b57a66'});obelisk(68.8,11,0,28.6,{cut:.16});between(R([[150,84],[150,86.2],[158,86],[158,84.2]]),R([[150.3,84.4],[150.3,85.8],[158,85.2],[158,85]]),0,2)},HAT)
  pair(-1475,-1371,39,7.5,27,[['Festival hall and its obelisks','Festsaal und seine Obelisken'],['Hatshepsut put this pair before the temple; the Third Pylon took its place.','Hatschepsut stellte dieses Paar vor den Tempel; der Dritte Pylon nahm seinen Platz ein.']])
  era(-1450,OLD,GRANITE,()=>{for(const c of [-11.5,11.5])obelisk(226,c,0,24)})
  era(-1400,340,GRANITE,()=>obelisk(262.5,2.5,0,31.5,{foot:1.8}),[['The single obelisk','Der einzelne Obelisk'],['Carved under Thutmose III, set up by Thutmose IV 35 years later, 33 metres high. Emperor Constantius II took it to Rome in 357; it stands before the Lateran.','Unter Thutmosis III. gemeißelt, 35 Jahre später von Thutmosis IV. aufgestellt, 33 Meter hoch. Kaiser Constantius II. ließ ihn 357 nach Rom bringen; er steht vor dem Lateran.']])

  /* The heart of the temple */
  era(-1500,OLD,LIME,()=>{
    for(const [c0,c1] of [[-33,-31],[47,49]]){block(58,77,c0,c1,0,15)}
    for(const s of [-1,1]){every(3,4.6,a=>{for(const c of s>0?[19,26,33,40]:[-19,-26])papyrus(...P(62.6+a,c),1,0,13,{n:8,painted:true})})}
    block(59,76,14.6,47,13,14,{top:DECK});block(59,76,-31,-14.6,13,14,{top:DECK})
  },HAT)
  era(...still,BARE,()=>{for(const c of [19,26,33,40,-19,-26])every(3,4.6,a=>papyrus(...P(62.6+a,c),1,0,13,{n:8,part:.06+roll()*.2}));broken(R([[59,-33],[77,-33],[77,-31],[59,-31]]),0,[5,6,4]);broken(R([[59,47],[77,47],[77,49],[59,49]]),0,[4,6,3])})
  const outer=(a0,a1,c0,c1)=>R([[a0,c0],[a1,c0],[a1,c1],[a0,c1]])
  era(-1450,OLD,LIME,()=>{k.solid(outer(77.7,223,-46.7,52),0,9.6,{holes:[outer(82.5,218.5,-42.2,47.5)]});cornice(outer(77.7,223,-46.7,52),9.2,{h:1.5,painted:true})},[['Girdle wall','Umfassungsmauer'],['Thutmose III put a wall of stone around the old temple. Ramesses II covered it with reliefs.','Thutmosis III. legte eine Mauer aus Stein um den alten Tempel. Ramses II. bedeckte sie mit Reliefs.']])
  era(...still,BARE,()=>{broken(outer(77.7,223,-46.7,-42.2),0,jag(18,4,7.4),{lean:.02});broken(outer(77.7,223,47.5,52),0,jag(18,5,8.4),{lean:.02});broken(outer(218.6,223,-42,-8),0,jag(4,4,7),{lean:.02});broken(outer(218.6,223,8,47),0,jag(5,4,7),{lean:.02})})
  era(-1450,OLD,LIME,()=>{
    for(const [a0,a1,c0,c1,h] of [[97,123,-40,-10,7],[97,123,14,44,7],[84,90,-28,-12,7],[84,90,16,44,7]]){const g=outer(a0,a1,c0,c1);k.solid(g,0,h,{top:DECK});cornice(g,h-.2,{h:1,painted:true})}
    every(6,4,s=>{for(const c of [-8.4,11.8])papyrus(...P(98.6+s,c),.62,0,6,{n:8,painted:true})});for(const c of [-8.4,11.8])block(97,121,c-1.4,c+1.4,6,7)
  })
  era(...still,BARE,()=>{for(const g of [outer(97,123,-40,-37),outer(97,123,-24,-22),outer(97,123,18,20),outer(97,123,30,32),outer(97,123,41,44)])broken(g,0,jag(6,1.5,6),{lean:.01});for(const g of [outer(97,99,-37,-10),outer(121,123,-37,-10),outer(97,99,16,41),outer(121,123,16,41)])broken(g,0,jag(5,1,5),{lean:.01});rubble(145,2,15,26)})
  const BARK=[['Bark shrine','Barkensanktuar'],['The holiest place, where the god’s boat rested. The shrine of granite that stands today was built around 320 BCE in the name of Philip Arrhidaeus, half-brother of Alexander the Great, in place of one of Thutmose III.','Das Allerheiligste, in dem die Barke des Gottes ruhte. Die Kapelle aus Granit, die heute steht, entstand um 320 v. Chr. im Namen des Philipp Arrhidaios, des Halbbruders Alexanders des Großen, anstelle einer Kapelle Thutmosis’ III.']]
  era(-1450,ever,{ink:'#bb8872',kind:PLAIN},()=>{const g=outer(100.5,117.3,-1.5,5.1);k.solid(g,0,5.8,{openings:[[P(100.5,1.8),.4,'rect',2.8,4,3,'dark'],[P(117.3,1.8),.8,'rect',2.4,3.4,3,'dark']]});cornice(g,5.6,{h:.9})},BARK)
  era(-1450,ever,GRANITE,()=>{for(const c of [-2.2,5.6])k.box(F(98,c),1.05,1.05,0,6.8)},[['Heraldic pillars','Wappenpfeiler'],['Two pillars of granite under Thutmose III: the lily of Upper Egypt and the papyrus of Lower Egypt.','Zwei Pfeiler aus Granit von Thutmosis III.: die Lilie Oberägyptens und der Papyrus Unterägyptens.']])
  era(...still,CALCITE,()=>k.box(F(150,1.5),6,6,0,.6))

  /* Akhmenu, the festival hall of Thutmose III */
  const AKH=[['Akhmenu, festival hall of Thutmose III','Achmenu, Festsaal Thutmosis’ III.'],['Built around 1450 BCE. The columns of its middle grow thicker towards the top, like the poles of a tent. Behind it lies the “botanical garden”, a room with reliefs of the plants and animals of Syria.','Um 1450 v. Chr. erbaut. Die Säulen der Mitte werden nach oben dicker, wie die Stangen eines Zeltes. Dahinter liegt der „Botanische Garten“, ein Raum mit Reliefs der Pflanzen und Tiere Syriens.']]
  both(-1450,painted=>{
    every(10,4.1,c=>{for(const a of [184.6,190])lathe(...P(a,-20+c),[[.95,0],[.95,.35],[.5,.36,,painted?PLAIN:undefined],[.68,5.4],[.95,5.5],[.95,6],[.62,6.5],[.62,7]],9)})
    every(11,4.1,c=>{for(const a of [180.6,194])k.box(F(a,-22+c),1,1,0,5.2)});for(const a of [185,189.6])for(const c of [-22.6,19.6])k.box(F(a,c),1,1,0,5.2)
    for(const a of [180.6,194])block(a-.7,a+.7,-23,21,5.2,6);for(const a of [182.8,191.8]){const c0=-23,c1=21;every(10,4.4,s=>block(a-.4,a+.4,c0+s,c0+s+1.1,6.5,7.4));block(a-.5,a+.5,c0,c1,7.4,7.8)}
    block(179.6,182.6,-23.4,21.4,6,6.5,{top:DECK});block(192,195.4,-23.4,21.4,6,6.5,{top:DECK});block(182.2,192.4,-23.4,21.4,7.8,8.5,{top:DECK})
    if(painted){for(const g of [outer(197.6,216.6,-37,10),outer(197.6,216.6,12,43),outer(179,197,24.5,43),outer(179,197,-37,-25)]){k.solid(g,0,5.6,{top:DECK});cornice(g,5.4,{h:.9,painted})}}
    else{for(const g of [outer(197.6,216,-37,-35.4),outer(197.6,216,-9.8,-8.6),outer(197.6,216,9.8,11.2),outer(197.6,216,31,32.4),outer(179,216,42,43.6)])broken(g,0,jag(5,2.4,5.6),{lean:.01});for(const c of [-7,-4.4,-1.8,.8])papyrus(...P(204.5,c),.5,0,4.8,{n:8});block(203.8,205.2,-7.6,1.4,4.8,5.5);every(4,4.4,s=>{for(const a of [199.6,203])if(s<9)papyrus(...P(a+s*.9,14+s),.55,0,4.4,{n:8,part:.8})})}
  },AKH)
  both(-1450,p=>{const g=outer(224.4,231.4,-9.7,9);p?(k.solid(g,0,6,{openings:[[P(231.4,0),.2,'rect',2.4,4,2,'dark']]}),cornice(g,5.8,{h:.9,painted:true})):broken(g,0,[2.6,3.4,2],{lean:.01});k.using(CALCITE,()=>colossus(232.6,-1.5,0,4,'seat',{base:.4}))},[['Temple of the hearing ear','Tempel des hörenden Ohres'],['Those who were not allowed into the temple brought their prayers to its back wall.','Wer den Tempel nicht betreten durfte, brachte seine Gebete an dessen Rückwand.']])
  both(-1260,p=>{const g=outer(251.6,277,-6.8,11.9);p?(k.solid(g,0,6.4,{openings:[[P(277,2.5),.2,'rect',3,4.6,2,'door']],top:DECK}),cornice(g,6.2,{h:1,painted:true})):(broken(outer(251.6,277,-6.8,-5),0,[3,4.4,5,4,2.2],{lean:.01}),broken(outer(251.6,277,10.1,11.9),0,[2.5,4,4.6,4,3],{lean:.01}),every(2,6,s=>{for(const c of [-1.5,6.5])papyrus(...P(266+s,c),.8,0,5.4,{n:9})}))},[['Eastern temple of Ramesses II','Osttempel Ramses’ II.'],['A temple at the back door of Karnak, open to the people.','Ein Tempel an der Hintertür von Karnak, dem Volk zugänglich.']])

  /* The sacred lake */
  const SEE=[['Sacred lake','Heiliger See'],['About 130 by 80 metres, dug under Thutmose III and fed by the ground water of the Nile. The priests washed here several times a day.','Etwa 130 mal 80 Meter groß, unter Thutmosis III. ausgehoben und vom Grundwasser des Nils gespeist. Hier wuschen sich die Priester mehrmals am Tag.']]
  era(-1450,ever,{ink:'#c6b089',kind:ASHLAR},()=>{const ring=R(LAKE),l=k.lengthOf(ring);for(let i=0;i<7;i++)k.band(ring,0,l,-1.1-i*.75,i?-.2-i*.75+.02:1.4,-7,.25-i*.62)},SEE)
  era(-1450,ever,{},()=>k.water(R(LAKE),-3.1))
  era(-1350,ever,GRANITE,()=>{k.box(F(105,83),2.4,2.4,0,1.9);k.using({loose:'roof'},()=>{const [x,z]=P(105,83);lathe(x,z,[[1,1.9],[1.15,2.2],[1,2.7],[.5,3.05],[.05,3.12]],10)})},[['Scarab of Amenhotep III','Skarabäus Amenophis’ III.'],['The beetle of the rising sun, of granite. It came here from the king’s temple on the west bank.','Der Käfer der aufgehenden Sonne, aus Granit. Er kam aus dem Totentempel des Königs auf der Westseite hierher.']])
  both(-690,p=>{const g=outer(86,113.6,55.4,79);p?(k.solid(g,0,6,{top:DECK}),cornice(g,5.8,{h:1,painted:true})):broken(g,0,[2,3,2.6,1.6,2.2,1.4,2.6,3.2],{deep:2,lean:.02})})
  era(-1450,OLD,MUD,()=>{const g=outer(100,220,184,194);k.solid(g,0,4.4);every(12,10,a=>block(101+a,104+a,186,192,4.3,5.2))},[['Storehouses and poultry yard','Speicher und Geflügelhof'],['Geese, the birds of Amun, were kept beside the lake.','Gänse, die Vögel des Amun, hielt man neben dem See.']])

  /* The aten temple of Akhenaten */
  era(-1352,-1320,LIME,()=>{
    const g=outer(372,540,-66,64);k.solid(g,0,7,{holes:[outer(374,538,-64,62)],openings:[[P(372,-1),.1,'rect',6,5.6,1,'open']],yard:[[P(374,-1),.1,'rect',6,5.6,1,'open']]})
    const spots=[...Array.from({length:7},(_,i)=>[376.6,-54+i*17.6,0]),...Array.from({length:9},(_,i)=>[385+i*16,-60.6,90]),...Array.from({length:9},(_,i)=>[385+i*16,58.6,-90])]
    for(const [a,c,t] of spots){k.box(F(a,c),1.9,1.9,0,6.6);const g=F(a,c,t),q=axial(...at(g,1.35,0));k.using({ink:'#c98f66',kind:PLASTER},()=>colossus(...q,t,5.6,'osiris',{base:.3}))}
    every(10,12,a=>every(8,12,c=>block(398+a,400.6+a,-44+c,-42+c,0,1.1)));block(505,520,-9,7,0,2);block(509,517,-5,3,2,3)
  },[['Gem-pa-Aten','Gem-pa-Aton'],['Akhenaten’s temple for the sun disc, open to the sky, with colossal statues of the king. Horemheb pulled it down. It lies under the houses east of the precinct; its place is only roughly known, its size estimated.','Echnatons Tempel für die Sonnenscheibe, unter freiem Himmel, mit Kolossalstatuen des Königs. Haremhab ließ ihn abreißen. Er liegt unter den Häusern östlich des Bezirks; seine Lage ist nur ungefähr bekannt, seine Größe geschätzt.']])

  /* Smaller temples with a pylon, a court and a dark house of the god behind */
  function house(origin,from,{w,l,high,gate:way,tw,td,court,h,rear,step=4.2,osiris,masts=2,standing=true,porch=2},item){
    const own=temple(k,ground,origin,art),box=(a0,a1,c0,c1,...o)=>own.block(a0,a1,c0,c1,...o),r=(a0,a1,c0,c1)=>own.R([[a0,c0],[a1,c0],[a1,c1],[a0,c1]])
    both(from,painted=>{
      const W=w/2,deck=painted?DECK:['#c6ae88',PAVING]
      for(const s of [-1,1]){const g=own.R([[0,s*way/2],[0,s*tw/2],[td,s*tw/2],[td,s*way/2]]);painted||standing?own.tower(g,0,high,{painted,crown:1.4,masts:painted&&masts?Array.from({length:masts},(_,i)=>[0,s*(way/2+(i+.5)*(tw/2-way/2)/masts)]):[]}):own.broken(g,0,[high*.75,high*.8,high*.6,high*.5],{lean:.08})}
      own.gate(-.3,td+.2,-way/2-.6,way/2+.6,0,high*.8,{sill:high*.58,jamb:1,painted,crown:1.1})
      k.solid(r(td-.5,court+1,-W,W),0,h,{holes:[r(td+.2,court+.8,-W+1.5,W-1.5)]});if(painted)cornice(r(td+.4,court+1,-W,W),h-.2,{h:1,painted})
      const n=Math.floor((court-td-3)/step)
      for(const s of [-1,1]){for(let i=0;i<=n;i++){const a=td+2.6+i*step;osiris?(own.block(a-.9,a+.9,s*(W-5.6)-.9,s*(W-5.6)+.9,0,h-1.8),own.colossus(a,s*(W-6.9),s>0?-90:90,h-3,'osiris',{base:.3})):own.papyrus(...own.P(a,s*(W-4.8)),.85,0,h-1.8,{n:9,painted})}
        const e=s*(W-(osiris?5.6:4.8));box(td+.3,court+.7,e-1,e+1,h-1.8,h-.8);const [p,q]=[e-s*1.2,s*(W-1.4)].sort((x,y)=>x-y);box(td+.3,court+.7,p,q,h-.8,h-.2,{top:deck})}
      for(let j=0;j<porch;j++)for(const c of [-1.5,-.5,.5,1.5])own.papyrus(...own.P(court-1.2-j*3.8,c*(W-6.4)/1.7),.85,0,h-1.8,{n:9,painted})
      box(court-1.2-(porch-1)*3.8-1.2,court+1,-W+1.4,W-1.4,h-1.8,h-.2,{top:deck})
      const hall=court+(l-court)*.4;k.solid(r(court+1,hall,-W,W),0,h,{top:deck});cornice(r(court+1,hall,-W,W),h-.2,{h:1,painted});k.solid(r(hall,l,-W,W),0,rear,{top:deck});cornice(r(hall,l,-W,W),rear-.2,{h:.9,painted})
    },item)
    return own
  }
  const chons=house(frame(...P(-97.6,304.4),117-90),-1170,{w:28,l:66,high:18,gate:4.6,tw:34.5,td:7,court:28,h:8.6,rear:6.6,porch:2},[['Temple of Khonsu','Tempel des Chons'],['The house of the moon god, child of Amun and Mut, begun by Ramesses III. It is the best preserved temple of Karnak: pylon, court, hall and shrine stand to the roof.','Das Haus des Mondgottes, Kind von Amun und Mut, von Ramses III. begonnen. Es ist der am besten erhaltene Tempel von Karnak: Pylon, Hof, Saal und Heiligtum stehen bis zum Dach.']])
  house(frame(...P(-70.6,34.8),117+90),-1180,{w:25.6,l:60,high:14,gate:3.8,tw:27.5,td:5.4,court:26,h:8,rear:6.4,osiris:true,masts:1,porch:1,standing:false},[['Temple of Ramesses III','Tempel Ramses’ III.'],['A small complete temple as a resting place for the barks: gate, court with statues of the king as Osiris, hall and three shrines.','Ein kleiner vollständiger Tempel als Station der Barken: Tor, Hof mit Statuen des Königs als Osiris, Saal und drei Kapellen.']])
  era(-690,OLD,LIME,()=>{every(4,4.4,a=>{for(const c of [-7,-3.4,3.4,7])chons.papyrus(...chons.P(-3-a*.62,c),.62,0,6.6,{n:8,painted:true,open:true})})})
  both(-1190,p=>{const g=outer(-122,-101.6,-36,-20.6);k.solid(g,0,p?6.6:5.6,{openings:[-31,-28.4,-25].map(c=>[P(-112+(c+28)*2.1,-20.6),.1,'rect',2.2,3.8,2,'dark']),top:DECK});if(p)cornice(g,6.4,{h:1,painted:true})},[['Shrine of Sety II','Kapelle Sethos’ II.'],['Three chapels for the barks of Mut, Amun and Khonsu.','Drei Kapellen für die Barken von Mut, Amun und Chons.']])
  both(-160,p=>{const g=outer(-160.8,-118.5,291,315);k.solid(outer(-161.6,-117,290,315.8),0,2,{top:['#cbb58e',PAVING]});k.solid(g,2,p?9.4:8.2,{top:DECK,openings:[[P(-160.8,303),2.1,'rect',2.6,4.6,2,'dark']]});if(p)cornice(g,9.2,{h:1.2,painted:true})},[['Temple of Opet','Tempel der Opet'],['Finished by Ptolemy VIII for the goddess who protects mothers, in the shape of a hippopotamus.','Von Ptolemaios VIII. vollendet für die Göttin, die Mütter beschützt, in Gestalt eines Nilpferds.']])
  both(-245,p=>{gate(-103.6,-91.6,348.2,358,0,21,{sill:14.6,across:true,jamb:3.2,crown:2.2,painted:p})},[['Gate of Ptolemy III (Bab el-Amara)','Tor Ptolemaios’ III. (Bab el-Amara)'],['The southern gate, 21 metres high, was to stand between two towers that were never built.','Das Südtor, 21 Meter hoch, sollte zwischen zwei Türmen stehen, die nie gebaut wurden.']])
  both(-370,p=>{gate(325,338,-2.6,10.5,0,19,{sill:14.5,jamb:3.4,crown:2,painted:p})},[['Eastern gate','Osttor'],['The gate of Nectanebo I in the great wall, about 19 metres high.','Das Tor Nektanebos’ I. in der großen Mauer, etwa 19 Meter hoch.']])
  both(-1430,p=>{const g=outer(86,109,271,309);p?(k.solid(g,0,5.6,{holes:[outer(88,96,273,307)],top:DECK}),every(10,3.6,c=>k.box(F(84.6,273+c),1,1,0,4.8)),block(84,87,271,309,4.8,5.6)):(every(10,3.6,c=>k.box(F(86,273+c),1,1,0,3+roll()*1.6)),broken(outer(98,106,280,300),0,[3.6,4.4,4,3]))},[['Building of Amenhotep II','Bau Amenophis’ II.'],['A hall of pillars for the jubilee of the king.','Eine Pfeilerhalle für das Jubiläum des Königs.']])
  both(-1440,p=>{const g=outer(108,126,-186,-173.6);k.solid(g,0,p?6:5,{top:DECK});if(p)cornice(g,5.8,{h:1,painted:true});every(4,8,(a,i)=>gate(78+a,79.6+a,-187,-180,0,5.6-i*.2,{jamb:1.6,sill:4,crown:.8,painted:p}))},[['Temple of Ptah','Tempel des Ptah'],['Thutmose III built it for the god of craftsmen. In its shrine the sun falls on a statue of the lion goddess Sekhmet.','Thutmosis III. baute ihn für den Gott der Handwerker. Im Heiligtum fällt die Sonne auf eine Statue der Löwengöttin Sachmet.']])
  both(-700,p=>{for(const g of [outer(-3,13,-113,-106),outer(10.3,31,-135,-125),outer(16,30,-148,-140),outer(317,327,-80.6,-70.4)]){k.solid(g,0,p?4.2:2.6,{top:DECK});if(p)cornice(g,4,{h:.8,painted:true})}},[['Chapels of Osiris','Osiris-Kapellen'],['Small chapels of the last native dynasties, where the death and return of Osiris were celebrated.','Kleine Kapellen der letzten einheimischen Dynastien, in denen man Tod und Rückkehr des Osiris feierte.']])
  both(-390,p=>{const g=outer(-190,-174.6,54,65);k.solid(g,0,p?5.6:3,{holes:[outer(-188.8,-176,55.2,63.8)]});if(p)cornice(g,5.4,{h:.8,painted:true})})

  /* The great court */
  const COURT=[['Great court','Großer Hof'],['Shoshenq I, the Shishak of the Bible, began this court of nearly 8,000 square metres around 930 BCE. The ram sphinxes of the old avenue were pushed to its sides.','Schoschenq I., der Schischak der Bibel, begann diesen Hof von fast 8000 Quadratmetern um 930 v. Chr. Die Widdersphingen der alten Allee schob man an seine Seiten.']]
  both(-930,p=>{
    every(18,4.55,a=>papyrus(...P(-119+a,-45.8),1.02,0,9.4,{n:9,painted:p}));block(-121,-40,-47,-44.6,9.4,10.8);block(-122,-38,-56.4,-52,0,10.6);block(-121.6,-39,-52.4,-46.8,10.8,11.4,{top:DECK})
    every(7,5,a=>papyrus(...P(-115.4+a,44.8),1.02,0,9.4,{n:9,painted:p}));block(-117,-84,43.6,46,9.4,10.8);block(-122,-84,50,54,0,10.6);block(-122,-84,45.8,50.4,10.8,11.4,{top:DECK})
    if(p){cornice(outer(-122,-38,-56.4,-52),11.2,{h:1.2,painted:true})}
    for(const a of [-51.6,-42])papyrus(...P(a,44.8),1.1,0,9.6,{n:9,painted:p});block(-55,-38.6,43.6,46,9.6,11)
  },COURT)
  const TAH=[['Kiosk of Taharqo','Kiosk des Taharqa'],['Ten open papyrus columns, 21 metres high, stood around an altar of calcite, built by the Kushite king around 680 BCE. One is left. It never had a roof of stone.','Zehn offene Papyrussäulen, 21 Meter hoch, standen um einen Altar aus Kalzit, um 680 v. Chr. vom König aus Kusch errichtet. Eine blieb. Ein Dach aus Stein gab es nie.']]
  era(-690,OLD,LIME,()=>{for(const s of [-1,1]){every(5,5.9,a=>papyrus(...P(-97.6+a,.6+s*8),1.49,0,20,{open:true,n:14,painted:true}));every(4,5.9,a=>block(-96+a,-93.2+a,.6+s*8-.6,.6+s*8+.6,0,3.4))}},TAH)
  era(...still,BARE,()=>{for(const s of [-1,1])every(5,5.9,(a,i)=>papyrus(...P(-97.6+a,.6+s*8),1.49,0,20,{open:true,n:14,part:s>0&&i===4?1:[.1,.07,.16,.12,.09][i]}));every(4,5.9,a=>block(-96+a,-93.2+a,8,9.2,0,1.6))},TAH)
  era(-690,ever,CALCITE,()=>k.box(F(-84,.6),3.4,2.6,0,1.2),TAH)
  both(-680,p=>{for(const c of [-7,-2,6,11])every(5,3.9,a=>papyrus(...P(284.8+a,c),.66,0,8,{n:8,painted:p,part:p?1:.12+roll()*.3}));if(p)for(const c of [-7,-2,6,11])block(283.6,302,c-.7,c+.7,8,9)})

  /* Sphinxes and the quay */
  const RAMS=[['Avenue of the rams','Allee der Widder'],['Sphinxes with the head of a ram, the animal of Amun, each with a small king between the paws. More than a hundred lined the way from the quay to the temple.','Sphingen mit dem Kopf eines Widders, des Tieres des Amun, jede mit einem kleinen König zwischen den Pranken. Mehr als hundert säumten den Weg vom Kai zum Tempel.']]
  const row=(n,a,step,c)=>every(n,step,s=>{guard(a+s,c-7,90);guard(a+s,c+9.2,-90)})
  era(-1260,ever,BARE,()=>row(16,-206,4.35,0),RAMS);era(-1260,-935,BARE,()=>row(18,-132,4.6,0),RAMS)
  era(-930,ever,BARE,()=>{every(12,4.3,a=>guard(-98+a*.55,-40,90));every(12,4.3,a=>guard(-117+a*.62,40,-90))},RAMS)
  era(-1260,ever,BARE,()=>{block(-224,-208,-8,10,-6,.9);block(-233,-223,-3,5,-6,.3);obelisk(-211,-5,.9,3.2,{foot:.6,tip:'#cbb088'})},[['Quay','Kai'],['The landing stage where the bark of Amun left for the great festivals. Marks on its front record the height of the Nile floods.','Die Anlegestelle, an der die Barke des Amun zu den großen Festen ablegte. Marken an der Front halten die Höhe der Nilfluten fest.']])
  // The road to the temple of Mut, and the one before the gate of Khonsu.
  era(-1310,ever,BARE,()=>{for(const [a,c,b,d,n] of [[59.5,362,90,580,15],[-97.5,372,-102,500,9]])for(let i=0;i<n;i++){const t=i/n,x=a+(b-a)*t,z=c+(d-c)*t;guard(x-5.5,z,0);guard(x+5.5,z,180)}},[['Road to Mut and Luxor','Straße nach Mut und Luxor'],['A road lined with sphinxes ran from here for almost three kilometres to the temple of Luxor.','Eine Straße mit Sphingen führte von hier fast drei Kilometer weit zum Tempel von Luxor.']])

  /* Walls of mud brick */
  const NECTANEBO=[['Enclosure wall','Umfassungsmauer aus Lehm'],['Nectanebo I enclosed the precinct with a wall about 21 metres high, 12 metres thick and more than 2 kilometres long. Its layers rise and fall like waves: perhaps an image of the primeval ocean.','Nektanebos I. umschloss den Bezirk mit einer Mauer von etwa 21 Metern Höhe, 12 Metern Dicke und mehr als 2 Kilometern Länge. Ihre Lagen heben und senken sich wie Wellen: vielleicht ein Bild des Urozeans.']]
  const RING=[R('-128,-59 -127,-110 -176,-112 -177,-230 74.5,-197 335,-170 332,-3'),R('332,11 331,323 92,341.6'),R('23,346 -43.6,348 -91,352.6'),R('-104,353 -184,357 -178,129 -182,128 -182,107 -130,103 -130,55')]
  era(-375,OLD,MUD,()=>RING.forEach(p=>mudwall(p,{thick:10.5,high:20,step:16})),NECTANEBO)
  era(...still,MUD,()=>RING.forEach((p,j)=>mudwall(p,{thick:9.4,step:11,high:i=>[7.5,6.4,2.6,5.6][j]*(.62+.38*Math.sin(i*1.3+j)+.3*roll())+.6})),NECTANEBO)
  era(-1450,-376,MUD,()=>{for(const p of [R('56,-52 57,-104 250,-104 250,-4'),R('250,10 250,204 74,204 64,170')])mudwall(p,{thick:6,high:10,step:17})})

  /* Houses, gardens, trees and people */
  const free=(a,c,m=8)=>!(a>-240-m&&a<345+m&&c>-240&&c<365)
  const wet=(a,c,y)=>{const [x,z]=P(a,c);return ground(x,z,y)<-.4}
  const town=(from,to,n,spots,year)=>era(from,to,{ink:'#bb9f79',kind:PLASTER,loose:true},()=>{const list=[];for(let i=0;i<n*3&&list.length<n;i++){const [a0,a1,c0,c1]=spots[i%spots.length],a=Math.round((a0+roll()*(a1-a0))/13)*13+roll()*3,c=Math.round((c0+roll()*(c1-c0))/12)*12+roll()*3;if(!wet(a,c,year)&&!list.some(o=>Math.abs(o[0]-a)<12&&Math.abs(o[1]-c)<11))list.push([a,c,(roll()-.5)*8,7+roll()*5,6+roll()*4,3+roll()*3.4])}houses(list)})
  town(-1950,-1480,70,[[110,235,-68,-20],[180,232,30,86],[100,180,60,88],[196,232,-60,80]],-1900)
  town(-1480,-376,110,[[262,325,-150,-60],[262,325,60,300],[120,320,214,320],[-120,40,-190,-80],[-110,-20,120,230]],0)
  town(-1480,OLD,120,[[350,540,120,340],[350,540,-330,-110],[-60,330,-380,-250],[-330,-240,120,380],[130,330,380,520],[-60,20,400,560]],0)
  era(-375,OLD,{ink:'#bb9f79',kind:PLASTER,loose:true},()=>{const list=[];every(9,15,a=>every(4,14,c=>list.push([125+a,222+c,0,10,9,4+roll()*2])));every(6,15,a=>every(3,14,c=>list.push([-96+a,-180+c,0,10,8,4])));houses(list)})
  era(1960,ever,{ink:'#cdb394',kind:PLASTER,loose:true},()=>{const tones=['#cdb394','#d8c3a4','#bf9f80','#d9cdb8','#c99f80'];HOUSES.split(' ').forEach((s,i)=>{const [a,c,t,l,w]=s.split(',').map(Number);k.using({ink:tones[i%5]},()=>houses([[a,c,t,l,w,5+(i*7%5)*2]],{doors:false}))})})
  era(1960,ever,{},()=>pairs(PALMS).forEach(([a,c])=>palm(...P(a,c))))
  const grove=(from,to,spots,year)=>era(from,to,{},()=>{for(const [n,a0,a1,c0,c1] of spots)for(let i=0;i<n;i++){const a=a0+roll()*(a1-a0),c=c0+roll()*(c1-c0);if(!wet(a,c,year))palm(...P(a,c))}})
  grove(-1950,-1480,[[14,60,90,-90,120],[10,240,290,-100,120],[10,100,240,100,140],[24,-220,-110,-200,300]],-1900)
  grove(-1480,OLD,[[22,-420,-236,-200,-60],[22,-420,-236,60,200],[16,230,250,60,180],[14,-120,20,-110,-70],[14,-100,-10,180,260],[10,350,380,-100,110]],0)
  era(-1480,OLD,{ink:'#8a9560',kind:EARTH},()=>{for(const [a0,a1,c0,c1] of [[-190,-140,-60,-16],[-190,-140,20,62]])k.using({loose:true},()=>k.lid(outer(a0,a1,c0,c1),.1))})

  // Today: the seats of the light show, the open-air museum, rows of blocks, visitors.
  era(1972,ever,{ink:'#b9b2a4',kind:PLAIN},()=>every(9,2,(a,i)=>block(262+a,264+a,97,194,0,1.2+i*1.1)),[['Seats of the light show','Tribüne der Lichtschau'],['Since the 1970s an evening show ends here, above the lake.','Seit den 1970er Jahren endet hier am See eine abendliche Vorführung.']])
  era(1950,ever,{ink:'#c4a983',kind:PLAIN,loose:true},()=>every(9,12.5,c=>every(26,4.6,a=>{if(roll()<.86)k.box(F(-128+a,122+c,roll()*8),1.6+roll()*1.6,1.3,0,.5+roll()*.9)})),[['Stones waiting for their place','Steine, die auf ihren Platz warten'],['Thousands of blocks from the pylons lie in rows, numbered and photographed, until it is known where they belong.','Tausende Blöcke aus den Pylonen liegen in Reihen, nummeriert und fotografiert, bis man weiß, wohin sie gehören.']])
  era(1997,ever,{ink:'#b8806f',kind:PLAIN},()=>{const g=outer(-122,-115.2,-182.8,-163);k.solid(g,0,.9,{out:.4});k.solid(g,.9,6.3,{openings:[[P(-118.6,-163),1,'rect',2.2,3.6,2,'dark']]});cornice(g,6.2,{h:.8})},[['Red Chapel of Hatshepsut','Rote Kapelle der Hatschepsut'],['Her shrine for the bark, of red quartzite. Thutmose III took it down; more than 300 blocks were found again and put together in 1997 and 2000.','Ihr Heiligtum für die Barke, aus rotem Quarzit. Thutmosis III. trug es ab; über 300 Blöcke fand man wieder und setzte sie um 2000 zusammen.']])
  era(-1470,-1451,{ink:'#b8806f',kind:PLAIN},()=>{const g=outer(101,118,-1.6,5.2);k.solid(g,0,6.2);cornice(g,6,{h:.8})})
  era(1947,ever,CALCITE,()=>{for(const [a,c] of [[-155,-172],[-153,-159],[-162,-158.7],[-100.5,-106],[-75.5,-101]]){const g=rect(F(a,c),6,3.6);k.solid(g,0,3.8,{openings:[[P(a-3,c),.1,'rect',1.7,2.8,2,'dark']]});cornice(g,3.7,{h:.5})}})
  era(1990,ever,BARE,()=>{every(12,5.4,a=>{for(const c of [-219,-192])k.box(F(-163+a,c),1.1,1.1,0,4.6)});for(const c of [-219,-192])block(-164,-102.6,c-.6,c+.6,4.6,5.4)})
  const crowd=(from,to,n,spots,look)=>era(from,to,{},()=>{for(let i=0;i<n;i++){const [a0,a1,c0,c1]=spots[i%spots.length],[x,z]=P(a0+roll()*(a1-a0),c0+roll()*(c1-c0));person(x,z,roll()*360,{y:.12,...look(i)})}})
  crowd(1950,ever,46,[[-200,-140,-3,4],[-116,-45,-6,7],[-60,-44,-30,30],[40,50,-20,20],[95,125,80,87],[-20,20,-2,2]],i=>({coat:['#d8d8d2','#7f95ad','#b45f4e','#c9b178','#4d5a66'][i%5]}))
  crowd(-1480,OLD,34,[[-200,-140,-3,4],[-116,-45,-6,7],[-60,-44,-30,30],[40,50,-20,20],[95,170,80,87]],()=>({coat:'#efe9da',skin:'#9c6b47'}))
  crowd(-1950,-1481,16,[[76,86,-10,14],[95,120,-30,30],[130,144,-14,16]],()=>({coat:'#efe9da',skin:'#9c6b47'}))
  // The bark of Amun carried by priests, on its way to the quay.
  era(-1480,OLD,{},()=>{const y=1.75,spot=(a,c,h)=>V(P(-172+a,.6+c),h);for(let i=0;i<8;i++)for(const c of [-1.1,1.1])person(...P(-176+i*1.15,.6+c),117+180,{y:.12,coat:'#f1ecdf',skin:'#9c6b47'});loose('#d9b24c',PLAIN,()=>{for(const c of [-1.1,1.1])k.beam(spot(-5,c,y),spot(5.4,c,y),.16);k.beam(spot(-3.2,0,y+.35),spot(3.2,0,y+.35),1.1,.5);for(const s of [-1,1]){k.beam(spot(s*3.1,0,y+.35),spot(s*4.6,0,y+1.5),.5,.34);k.box(F(-172+s*4.6,.6),.7,.6,y+1.4,y+2.1)}k.box(F(-172,.6),2,1.1,y+.6,y+2.3)});loose('#efe6d0',CLOTH,()=>k.box(F(-172,.6),2.2,1.3,y+2.3,y+2.45))},[['Bark of Amun','Barke des Amun'],['At the Opet festival priests carried the god in his golden boat out of the temple and brought him to Luxor.','Beim Opet-Fest trugen Priester den Gott in seiner goldenen Barke aus dem Tempel und brachten ihn nach Luxor.']])
  const ship=(a,c,turn,l,y)=>{const g=F(a,c,turn),q=(s,b,h)=>V(at(g,s*l,b),y+h);loose('#8a6442',PLAIN,()=>k.sweep([[-.5,.2,2.4],[-.34,1.4,.9],[0,2,.5],[.34,1.4,.9],[.5,.2,2.6]].map(([s,w,h])=>[q(s,-w,h),q(s,w,h),q(s,w*.5,h-1.1),q(s,-w*.5,h-1.1)])));loose('#7a5a3a',PLAIN,()=>k.beam(q(.05,0,.3),q(.05,0,l*.55),.24));loose('#efe5cc',CLOTH,()=>{const s=[q(.05,-l*.24,l*.5),q(.05,l*.24,l*.5),q(.1,l*.24,l*.2),q(.1,-l*.24,l*.2)];k.quad(...s);k.quad(...s.reverse())});loose('#c98f5a',PLAIN,()=>k.box(frame(...at(g,-l*.16,0),g.turn),l*.18,2.2,y+.4,y+2.1))}
  era(-1950,-1480,{},()=>{ship(44,-40,90,15,LEVEL);ship(10,60,80,18,LEVEL);ship(-20,-190,75,16,LEVEL);ship(440,-60,95,14,LEVEL)});era(-1480,OLD,{},()=>{ship(-262,-26,0,20,LEVEL);ship(-290,24,8,16,LEVEL);ship(-420,2,0,18,LEVEL);ship(600,120,85,15,LEVEL)})
}
const at3=(a,y,c)=>{const [x,z]=P(a,c);return [x,y,z]}
export const castle={
  id:'karnak',name:['Karnak','Karnak'],place:['Egypt','Ägypten'],spot:[32.657932,25.718561],zero:76,dem:'karnak',usual:-1213,seed:29,reach:360,grid:{step:4,till:1400},wide:14,lands:[MK,1000],shade:[60,60,460],
  soil:{uGrass:'#7d8a4c',uDry:'#a99b6c',uSoil:'#a58d66',uRock:'#b49a72',uTree:'#4f6238',uPath:'#bfa97f',uWater:'#4d655c'},signs:atlas,sun:[238,40],air:['#7fa9d0','#e6dfcd'],haze:.00011,
  stages:[
    [-1930,['Island of Amun','Insel des Amun'],['A white temple of Senusret I stands on an island between two arms of the Nile. Its plan is known from traces; walls, houses and gardens around it are a reconstruction.','Auf einer Insel zwischen zwei Nilarmen steht ein weißer Tempel Sesostris’ I. Sein Grundriss ist aus Spuren bekannt; Mauern, Häuser und Gärten ringsum sind rekonstruiert.']],
    [-1440,['The Thutmosids','Die Thutmosiden'],['Thutmose I, Hatshepsut and Thutmose III build gates, obelisks, the festival hall and the sacred lake. The river has moved west.','Thutmosis I., Hatschepsut und Thutmosis III. bauen Tore, Obelisken, den Festsaal und den heiligen See. Der Fluss ist nach Westen gewandert.']],
    [-1345,['Amenhotep III and Akhenaten','Amenophis III. und Echnaton'],['The Third Pylon is the new front. In the east Akhenaten builds a temple under the open sky for the sun disc. Its exact place is estimated.','Der Dritte Pylon ist die neue Front. Im Osten baut Echnaton einen Tempel unter freiem Himmel für die Sonnenscheibe. Seine genaue Lage ist geschätzt.']],
    [-1213,['Ramesses II','Ramses II.'],['The great hypostyle hall is finished. Four pylons lead south, sphinxes line the way to the quay.','Der große Säulensaal ist vollendet. Vier Pylone führen nach Süden, Sphingen säumen den Weg zum Kai.']],
    [-1080,['End of the New Kingdom','Ende des Neuen Reiches'],['Ramesses III and his successors add the temple of Khonsu and a temple before the gate. The high priests now rule the south.','Ramses III. und seine Nachfolger fügen den Tempel des Chons und einen Tempel vor dem Tor hinzu. Die Hohepriester herrschen nun über den Süden.']],
    [-670,['Taharqo','Taharqa'],['A great court closes off the front. In its middle stand the ten tall columns of the king from Kush.','Ein großer Hof schließt die Front ab. In seiner Mitte stehen die zehn hohen Säulen des Königs aus Kusch.']],
    [-100,['Under the Ptolemies','Unter den Ptolemäern'],['A wall of mud brick, 21 metres high, encloses everything. The First Pylon stays unfinished.','Eine 21 Meter hohe Mauer aus Lehmziegeln umschließt alles. Der Erste Pylon bleibt unvollendet.']],
    [2026,['Today','Heute'],['The ruins with the open-air museum and the houses of Luxor. The outlines are measured; the broken tops of the walls are drawn after photographs.','Die Ruinen mit dem Freilichtmuseum und den Häusern von Luxor. Die Umrisse sind vermessen, die gebrochenen Mauerkronen nach Fotografien gezeichnet.']]
  ],
  home:[at3(30,0,50),252,26,480],cover:[at3(-20,8,10),262,17,300],mini:{view:[at3(60,0,60),250,34,900],foot:0},table:[...P(58,78),290,297],
  sights:[
    [['Great Hypostyle Hall','Großer Säulensaal'],at3(6,9,0),297,1,30.5,-1213],[['Avenue of the rams','Allee der Widder'],at3(-120,6,1),297,7,90,-1213],[['Obelisks','Obelisken'],at3(56,12,2),335,34,110,-1440],[['Sacred lake','Heiliger See'],at3(120,6,90),140,14,170],
    [['Temple of Khonsu','Tempel des Chons'],at3(-98,6,280),200,24,120,-1080],[['Southern gates','Südliche Tore'],at3(40,8,210),190,17,230,-1213],[['Akhmenu','Achmenu'],at3(190,3,0),250,36,90,2026],[['Gem-pa-Aten','Gem-pa-Aton'],at3(450,0,0),285,30,250,-1345],
    [['Kiosk of Taharqo','Kiosk des Taharqa'],at3(-84,8,0),290,20,100,-670],[['First Pylon','Erster Pylon'],at3(-130,12,0),297,7,150,2026],[['Ruins of the hall','Ruinen des Säulensaals'],at3(0,8,0),245,26,140,2026],[['Open-air museum','Freilichtmuseum'],at3(-135,2,-160),110,30,110,2026]
  ],
  cuts:[[['Through the hypostyle hall','Durch den Säulensaal'],[-AXIS.ux,-AXIS.uz],2.4,[at3(0,11,0),297,14,92]],[['Along the axis','Entlang der Achse'],[-AXIS.uz,AXIS.ux],.6,[at3(20,8,0),207,17,190]]],
  story:[
    ['Karnak was never finished, and that is its story. For almost two thousand years nearly every king who could afford it built here for Amun: a gate before the last gate, a hall before the last hall, obelisks higher than those of his father. So the temple grew outwards, and its oldest part lies deepest inside.','Karnak wurde nie fertig, und das ist seine Geschichte. Fast zweitausend Jahre lang baute hier nahezu jeder König für Amun, der es sich leisten konnte: ein Tor vor das letzte Tor, einen Saal vor den letzten Saal, Obelisken höher als die des Vaters. So wuchs der Tempel nach außen, und sein ältester Teil liegt am tiefsten innen.'],
    ['It was also a storehouse of its own past. What was in the way was taken down and put into the foundations and pylons. In them archaeologists found the White Chapel, tens of thousands of blocks of Akhenaten, and in 1903, in a pit before the seventh pylon, hundreds of statues of stone and thousands of bronze.','Er war auch ein Speicher seiner eigenen Vergangenheit. Was im Weg stand, trug man ab und füllte es in Fundamente und Pylone. Darin fanden Archäologen die Weiße Kapelle, Zehntausende Blöcke Echnatons und 1903 in einer Grube vor dem siebten Pylon Hunderte Statuen aus Stein und Tausende aus Bronze.']
  ],
  themes:[],
  about:['Measured: the outlines of all buildings that stand today, the main heights of pylons, columns, obelisks and gates. Reconstructed after excavations: the temple of Senusret I, roofs, colours and flagpoles. Estimated: the height of the Second, Fifth and Sixth Pylons, the temple of Akhenaten, the river arms beside the temple (after drill cores), the houses, gardens and enclosure walls before Nectanebo. Years are rounded.','Vermessen: die Umrisse aller Bauten, die heute stehen, und die wichtigsten Höhen von Pylonen, Säulen, Obelisken und Toren. Nach Grabungen rekonstruiert: der Tempel Sesostris’ I., Dächer, Farben und Fahnenmasten. Geschätzt: die Höhe des Zweiten, Fünften und Sechsten Pylons, der Tempel Echnatons, die Flussarme neben dem Tempel (nach Bohrkernen), Häuser, Gärten und die Umfassungsmauern vor Nektanebos. Die Jahre sind gerundet.'],
  sources:[['Digital Karnak, UCLA and UC Santa Cruz','https://digitalkarnak.ucsc.edu/'],['Mariette, Karnak: étude topographique et archéologique, 1875','https://digi.ub.uni-heidelberg.de/diglit/mariette1875bd2'],['Conceptual origins and geomorphic evolution of the temple of Amun-Ra at Karnak, Antiquity','https://www.cambridge.org/core/journals/antiquity'],['OpenStreetMap','https://www.openstreetmap.org/'],['Copernicus GLO-30','https://doi.org/10.5270/ESA-c5d3d65']],
  land,build
}
