// Ships of the Pacific war, 1942 and 1944. Fields as in steelClasses.js; flight is the flight deck of a carrier, island how far its island stands to starboard.
import {musashi,yamato} from './yamato.js'
import {iowa} from './iowa.js'
import {baskets,storeys,withTower} from './steelTowers.js'
import {trim} from './steelClasses2.js'
const at=(base,more)=>({...base,...more})
const navy={grey:[.075,.1,.135],hull:[.055,.08,.115],deck:[.05,.07,.09],flight:[.075,.1,.125]},sea={...navy,grey:[.13,.165,.2],hull:[.07,.1,.14]}
const kure={grey:[.17,.185,.19],hull:[.155,.17,.175],deck:[.25,.185,.115],flight:[.34,.27,.17]},iron={...kure,deck:[.17,.12,.09]}
const pairs=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])

// United States: carriers
const yorktown={open:1,L:246.7,B:25.4,paint:sea,deck:[[0,10.4]],island:12.4,flight:{wing:['f4f','sbd','tbd'],from:.012,to:.99,high:17.4,wide:27,us:1,hangar:[.12,.93],lifts:[.21,.47,.75]},
  guns:[...pairs([.09,.13],11.4,13.6,'u5'),...pairs([.88,.92],11.4,13.6,'u5'),[.355,14,18.4,0,'q28'],[.375,14,21.2,0,'q28'],[.585,14,21.2,180,'q28'],[.605,14,18.4,180,'q28']],
  houses:[[.36,.6,5.6,17.4,3],[.385,.45,6.4,20.4,3],[.39,.44,6.6,23.4,2.8],[.46,.575,6,20.4,9.6]],bridge:[.412,26.2,1],funnels:[[.517,23,5.4,32.5]],masts:[[.45,47,'p',34]]}
const essex=at(yorktown,{L:265.8,B:28.4,paint:navy,island:14.4,deck:[[0,11]],flight:{wing:['f6f','sb2c','tbf'],from:.012,to:.985,high:18.3,wide:31,us:1,hangar:[.13,.93],lifts:[.2,.74]},
  guns:[[.33,16,19,0,'u52'],[.37,16,21.6,0,'u52'],[.56,16,21.6,180,'u52'],[.6,16,19,180,'u52'],...[.16,.2,.8,.84].map(f=>[f,-15.4,15,-90,'u5']),...pairs([.05,.95],8,13,'q40')],
  houses:[[.39,.545,6,18.3,3],[.4,.47,7,21.3,3],[.405,.46,7,24.3,2.8],[.465,.54,6.4,21.3,9]],bridge:[.425,27.1,1],funnels:[[.503,12,5.6,33.5]],masts:[[.462,50,'p',36]]})
const independence=at(yorktown,{L:189.7,B:21.8,paint:navy,island:11.6,deck:[[0,9.4]],flight:{wing:['f6f','tbf'],from:.06,to:.965,high:15.8,wide:22.6,us:1,hangar:[.17,.93],lifts:[.29,.68]},guns:pairs([.03,.97],2.4,9.6,'q40'),
  houses:[[.31,.36,3.4,15.8,5]],bridge:[.33,20.8,1],funnels:[.45,.49,.56,.6].map(f=>[f,2.6,2.2,20.5]),masts:[[.37,36,'p',0]]})
const casablanca=at(yorktown,{open:0,L:156.1,B:19.9,paint:navy,island:10.8,deck:[[0,8]],flight:{wing:['f4f','tbf'],from:.045,to:.975,high:13.6,wide:24,us:1,hangar:[.17,.93],lifts:[.27,.77]},guns:[[.985,0,8.4,180,'u5'],...pairs([.12,.5,.9],11,11.6,'q40')],
  houses:[[.25,.32,3.6,13.6,5.4]],bridge:[.275,19,1],funnels:[[.62,2,1.8,16.4],[.67,2,1.8,16.4]],masts:[[.315,34,'p',0]]})
// Cruisers and destroyers
const northampton={L:182.9,B:20.1,paint:sea,deck:[[0,9.6],[.5,7]],guns:[[.18,0,10.6,0,'u8'],[.255,0,13.2,0,'u8'],[.8,0,8.2,180,'u8']],funnels:[[.4,6,4.4,25],[.545,6.4,4.4,25]],masts:[[.335,42,'t',26],[.62,38,'t',22]],
  houses:[[.29,.46,8.6,9.6,2.8],[.295,.36,9,12.4,3],[.5,.68,9,7,3],[.58,.66,7,10,3.4]],bridge:[.315,15.4,2],battery:[[.42,.54,4,10,'u5o']],boats:[.46,.52,10.4],cranes:[[.5,1],[.5,-1]]}
const portland=at(northampton,{L:185.9,masts:[[.33,34,'p',0],[.62,36,'t',20]],houses:[[.29,.46,8.6,9.6,2.8],[.295,.35,9.4,12.4,3],[.5,.68,9,7,3],[.57,.66,7,10,3.4]]})
const astoria=at(northampton,{L:179.2,B:18.8,guns:[[.19,0,10.6,0,'u8'],[.27,0,13.2,0,'u8'],[.79,0,8.2,180,'u8']],funnels:[[.425,6.4,4.4,25],[.51,5.4,4.4,25]],masts:[[.385,40,'p',0],[.575,38,'t',21]],
  houses:[[.31,.66,8.8,9.6,2.8],[.315,.38,9.6,12.4,3],[.32,.37,9,15.4,2.8],[.56,.66,8,12.4,3.6]],bridge:[.34,18.2,1],battery:[[.4,.56,4,10,'u5o']],boats:[.45,.52,12.8]})
const pensacola=at(northampton,{L:178.5,B:19.9,deck:[[0,8.4]],guns:[[.165,0,9.2,0,'u82'],[.235,0,11.8,0,'u8'],[.775,0,11.6,180,'u8'],[.845,0,9,180,'u82']],houses:[[.28,.46,8.6,8.4,2.8],[.285,.35,9,11.2,3],[.5,.72,9,8.4,3],[.58,.66,7,11.4,3]],bridge:[.305,14.2,2]})
const atlanta={L:165.1,B:16.2,paint:sea,deck:[[0,8.8],[.68,6.4]],guns:[[.16,0,9.6,0,'u52'],[.215,0,12.2,0,'u52'],[.27,0,14.8,0,'u52'],[.645,5.4,9.8,90,'u52'],[.645,-5.4,9.8,-90,'u52'],[.735,0,14,180,'u52'],[.79,0,10.6,180,'u52'],[.845,0,7.4,180,'u52']],
  funnels:[[.405,4.6,3.4,22.5],[.545,4.6,3.4,22.5]],masts:[[.355,38,'p',0],[.61,34,'p',0]],houses:[[.24,.68,8.2,8.8,2.8],[.285,.36,8.6,11.6,3],[.29,.345,8,14.6,2.8],[.62,.76,7,11.6,2.4]],bridge:[.315,17.4,1],boats:[.44,.5,11.8],tubes:[.7]}
const cleveland=at(astoria,{L:186,B:20.3,paint:navy,guns:[[.17,0,9.8,0,'u6'],[.245,0,12.4,0,'u6'],[.77,0,11,180,'u6'],[.84,0,8.4,180,'u6'],[.31,0,14.6,0,'u52'],[.71,0,13.8,180,'u52'],...pairs([.41,.61],7.6,11,'u52'),...pairs([.36,.68],6.4,13,'q40')],
  houses:[[.29,.73,9.4,9.6,2.8],[.33,.4,9.6,12.4,3],[.335,.39,8.6,15.4,2.8],[.56,.66,8,12.4,3.6]],bridge:[.355,18.2,1],funnels:[[.445,5.6,3.8,25],[.545,5.6,3.8,25]],battery:undefined})
const sims=trim({small:1,L:106.2,B:11,paint:sea,deck:[[0,6.6],[.3,4.2]],guns:[],single:[[.13,7,0,'u5'],[.2,9.4,0,'u5'],[.73,6.8,180,'u5'],[.84,4.8,180,'u5']],funnels:[[.42,4.4,2.6,15.5]],masts:[[.345,28,'p',0]],
  houses:[[.17,.34,6,6.6,2.4],[.235,.32,5.4,9,2.6],[.36,.6,4.4,4.2,2.2],[.66,.77,5,4.2,2.4]],bridge:[.27,11.6,2],boats:[.36,.42,6.8],tubes:[.52,.62]},[[0,6.7],[.1,5.9],[.2,5.3],[.3,4.9]],[[.3,2.75],[.6,2.6],[1,2.7]],[[.135,0,0,'u5h'],[.205,7.3,0,'u5h'],[.765,5.2,180,'u5h'],[.85,0,180,'u5h']],{deck:[[0,6.6],[.385,4.2]]})
const benham=trim(sims,[[0,6.6],[.1,5.8],[.2,5.2],[.3,4.85]],[[.3,2.7],[.6,2.55],[1,2.65]],[[.135,0,0,'u5h'],[.205,7.2,0,'u5h'],[.785,5.1,180,'u5h'],[.86,0,180,'u5h']],{L:104,B:10.8,funnels:[[.43,4.4,2.6,14.8]]}),porter=trim(sims,[[0,7],[.1,6.2],[.2,5.6],[.33,5.1]],[[.3,2.9],[.6,2.7],[1,2.8]],[[.125,0,0,'u52'],[.195,7.9,0,'u52'],[.775,5.4,180,'u52'],[.855,0,180,'u52']],{L:116.2,B:11.2,
  funnels:[[.4,3.6,2.6,16],[.53,3.6,2.6,16]],masts:[[.34,28,'p',0],[.62,24,'p',0]]})
// Deck, lines and guns of the Fletcher class are measured on the plans named in src/smallCraftPlans.js.
const level=list=>list.map(([f,h])=>[f,h-6])
const fletcher=at(sims,{L:114.8,B:12,paint:navy,deck:[[0,6]],sheer:level([[0,6.06],[.11,5.38],[.206,4.66],[.292,4.09],[.37,3.73],[.5,3.25],[.59,2.95],[.76,2.69],[1,2.81]]),
  lines:[[0,.04,.04],[.03,.75,.3],[.08,1.85,.9],[.132,3,1.75],[.236,4.2,3.2],[.288,4.75,3.95],[.34,5.2,4.6],[.44,5.8,5.6],[.52,5.97,5.9],[.6,5.85,5.8],[.676,5.65,5.4],[.754,5.35,4.9],[.83,5.05,4.3],[.91,4.6,3.6],[.96,4.2,3],[.98,3.8,2.6],[.994,2.9,2],[1,2,1.3]],
  single:[[.166,6.05,0,'u5h'],[.23,8.6,0,'u5h'],[.667,8.6,180,'u5h'],[.768,8.7,180,'u5h'],[.836,6.05,180,'u5h']],funnels:[[.415,3.9,2.5,13.9],[.54,3.7,2.4,12.8]],masts:[[.369,26.9,'p',0]],
  houses:[[.206,.346,6.4,6,3.1],[.372,.585,6.2,6,2.4],[.585,.81,5.4,6,2.6],[.262,.345,4.6,9,2.2]],bridge:[.315,11,1],boats:[.36,.42,7.9],tubes:[.482,.612]})
const sumner=at(fletcher,{B:12.5,lines:fletcher.lines.map(([f,a,b])=>[f,a*1.04,b*1.04]),single:[[.155,6.05,0,'u52'],[.225,8.6,0,'u52'],[.835,6.05,180,'u52']]})
const butler=at(fletcher,{L:93.3,B:11.2,sheer:level([[0,5.8],[.1,5.1],[.2,4.5],[.35,3.8],[.5,3.3],[.7,2.8],[.85,2.75],[1,2.85]]),lines:undefined,single:[[.155,6.05,0,'u5h'],[.852,6.05,180,'u5h']],funnels:[[.45,3.8,2.4,14]],masts:[[.35,26,'p',0]],houses:[[.2,.74,5.4,6,2.4],[.25,.34,5.4,8.4,2.6]],bridge:[.28,11,1],tubes:[.55]})
const ptboat={...trim({small:1,L:24.4,B:6.3,deck:[[0,2.4],[.3,1.9]]},[[0,2.75],[.1,2.62],[.2,2.42],[.3,2.22]],[[.3,2.22],[.6,1.75],[1,1.45]],[[.905,0,180,'f2']]),paint:navy,funnels:[],masts:[[.5,8,'p',0]],houses:[[.3,.58,3.4,1.9,1.5]],battery:[[.42,.7,2,2.2,'pt']]}
// Battleships
const colorado={L:190.2,B:29.7,paint:navy,deck:[[0,9.4],[.72,6.6]],guns:[[.18,0,10.4,0,'u162'],[.255,0,13.4,0,'u162'],[.755,0,10.4,180,'u162'],[.835,0,7.6,180,'u162'],...pairs([.41,.62],11.4,10,'u5'),...pairs([.47,.54],11.4,12.6,'q40')],
  funnels:[[.435,5,4.4,27],[.535,5,4.4,27]],masts:[[.36,48,'t',34],[.62,38,'p',24]],houses:[[.31,.68,15,9.4,3],[.32,.5,11,12.4,3],[.325,.38,10,15.4,3]],bridge:[.345,18.4,2],battery:[[.36,.64,4,9.8,'u5o']]}
// Surigao Strait, October 1944. Maryland still had her cage foremast, two stacks and mixed single 5-inch batteries.
// West Virginia had received the extensive Puget Sound rebuild, like Tennessee and California.
const maryland=baskets(at(colorado,{B:32.9,guns:[...colorado.guns.slice(0,4),...pairs([.38,.445,.529,.606],11.7,12.6,'u5o'),
  ...pairs([.345,.57,.647],10,10,'u40'),...pairs([.412,.5],14,10,'q40')],battery:[[.36,.588,4,7,'c51']],
  houses:[...colorado.houses,[.586,.643,7.6,12.4,8]]}),[.36,18.3,31.5])
maryland.masts.push([.615,35,'p',22])
// Stations from shipyard/tennessee/ship.js (1945 booklet). The two inner 5-inch mounts stand one deck higher.
// Heights and bridge outlines simplified for the battle scene. The sister ships' light guns varied.
const station=n=>1-(182.88-n*1.2192)/190.2
const wing=(n,z,y,d,type)=>[1,-1].map(s=>[station(n),s*z,y,d,type])
const tennessee={L:190.2,B:34.78,paint:navy,deck:[[0,6.7],[station(88),4.3]],guns:[
  [station(34.25),0,7.6,0,'u14'],[station(45.75),0,10.95,0,'u14'],[station(106.2),0,8.6,180,'u14'],[station(117.6),0,5.2,180,'u14'],
  ...wing(60.8,14.7,6.8,0,'u38'),...wing(68.6,14.95,9,0,'u38'),...wing(76.8,14.95,9,180,'u38'),...wing(84.75,15,6.8,180,'u38'),
  [station(53.5),0,15.4,0,'u40'],...wing(59,8.25,9,0,'u40'),...wing(64,9.6,11.9,0,'u40'),...wing(80,9.6,11.9,180,'u40'),
  [station(96.7),0,11.5,180,'u40'],...wing(101.1,13.5,4.5,180,'u40')],
  funnels:[[station(76.6),3.3,2.45,24.8]],masts:[[station(71.4),37.9,'t',0],[station(82.8),26.9,'t',0]],
  houses:[[station(53),station(88),21.4,6.7,2.2],[station(53),station(74),6.8,8.9,2.5],[station(60),station(74),8.6,11.4,2.3],
    [station(88),station(98),4.8,4.3,4.6],[station(84),station(93),6.5,8.9,11.7]],cranes:[[.985,0]]}
const westvirginia=at(tennessee,{guns:tennessee.guns.map(g=>g[4]==='u14'?g.with(4,'u162'):g)})
// Pennsylvania lost the old casemate battery in her 1943 refit. Keep her tripod mast and the earlier hull.
const pennsylvania=at(colorado,{L:185.3,B:32.4,guns:[[.18,0,10.4,0,'u14'],[.255,0,13.4,0,'u14'],[.755,0,10.4,180,'u14'],[.835,0,7.6,180,'u14'],
  ...pairs([.355,.613],12.9,9.5,'u38'),...pairs([.399,.556],9.6,12.5,'u38'),...pairs([.322,.357,.599,.628,.694],8.3,13,'u40')],
  funnels:[[.5,7,5,27]],masts:[[.36,46,'t',32],[.6,36,'p',0]],battery:undefined})

// New Mexico class, using the Idaho plan stations common to the register and the battle.
export function idaho44(){
  const x=p=>Math.round((4080-p)/3955*1e4)/1e4
  const c={L:190.2,B:32.5,paint:navy,clipper:3,rise:[1.2,.2],deck:[[0,7.8],[x(1735),5.8]],
    guns:[[x(3060),0,8.2,0,'u14'],[x(2790),0,11,0,'u14'],[.715,0,9.6,180,'u14'],[.795,0,6.4,180,'u14'],
      ...pairs([x(2310),x(2160),x(2010),x(1860)],12.6,11.2,'u5'),...pairs([x(2500),x(1920)],9.6,13.6,'q40'),...pairs([x(1790)],13.4,8.6,'q40')],
    funnels:[[x(2100),6.4,5,25.6]],masts:[[x(2230),39.6,'p',33],[x(1755),33,'p',24]],houses:[[x(2700),x(1735),24,7.8,3],[x(2560),x(1720),13,10.8,2.8],[x(1740),x(1560),8,13.6,7]],cranes:[[.985,0]]}
  return withTower(c,storeys(c.L,{at:x(2400),foot:13.6,top:26.6,n:5,l:12,w:10.4,left:.72,arm:3.4,over:.9}))
}
// Mississippi kept six 5-inch/51s until 1945, in addition to eight open 5-inch/25s.
const mississippi=idaho44()
// Leave clearance between the full-sized turret houses at the bow.
mississippi.guns[0][0]=.252
mississippi.guns=mississippi.guns.map(g=>g[4]==='u5'?g.with(4,'u5o'):g)
mississippi.battery=[[.39,.552,3,8.1,'c51']]

// Japan: carriers
const akagi={L:260.7,B:31.3,paint:kure,deck:[[0,12]],island:-13.6,flight:{wing:['zero','val','kate'],from:.03,to:.985,high:19.4,wide:30,hangar:[.12,.95],trunks:[[.47,8.4,15.8]],lifts:[.29,.55,.8]},
  guns:[...pairs([.36,.4,.44],15,14.6,'j5a'),...pairs([.83,.87,.91],15,7.4,'j8s')],houses:[[.42,.455,5.2,19.4,3],[.425,.452,6,22.4,2.6]],bridge:[.438,25,1],funnels:[[.47,8,5,0]],masts:[[.46,38,'p',0]]}
const kaga=at(akagi,{L:247.7,B:32.5,island:13.8,deck:[[0,12.4]],flight:{wing:['zero','val','kate'],from:.02,to:.99,high:20.6,wide:30,hangar:[.11,.95],trunks:[[.44,8.4,15.8]],lifts:[.24,.53,.83]},
  guns:[...pairs([.33,.37,.52,.56],15.4,15,'j5a'),...pairs([.72,.76,.8,.84,.88],15,7.4,'j8s')],houses:[[.3,.335,4.6,20.6,3],[.303,.332,5.4,23.6,2.6]],bridge:[.316,26.2,1],masts:[[.34,39,'p',0]]})
const soryu=at(akagi,{L:227.5,B:21.3,island:11.4,deck:[[0,9.6]],flight:{wing:['zero','val','kate'],from:.04,to:.99,high:16.6,wide:25.4,hangar:[.13,.94],trunks:[[.43,6,13],[.475,6,13]],lifts:[.24,.52,.78]},
  guns:[...pairs([.2,.33],12.6,13.4,'j5a'),[.75,12.6,13.4,90,'j5a'],[.75,-12.6,13.4,-90,'j5a']],houses:[[.35,.385,4.4,16.6,3],[.353,.382,5.2,19.6,2.6]],bridge:[.367,22.2,1],funnels:[[.43,6,4,0],[.475,6,4,0]],masts:[[.39,35,'p',0]]})
const hiryu=at(soryu,{L:227.4,B:22.3,island:-11.6,deck:[[0,10]],flight:{...soryu.flight,high:17.2,wide:26},houses:[[.485,.52,4.6,17.2,3],[.488,.517,5.4,20.2,2.6]],bridge:[.502,22.8,1],masts:[[.525,36,'p',0]]})
const zuikaku=at(soryu,{L:257.5,B:26,island:12.8,deck:[[0,10.6]],flight:{wing:['zero44','judy','kate'],from:.035,to:.975,high:17.6,wide:28.6,hangar:[.13,.94],trunks:[[.42,6.4,14.4],[.46,6.4,14.4]],lifts:[.24,.5,.76]},
  guns:pairs([.2,.25,.68,.73],14.2,14,'j5a'),houses:[[.33,.37,4.8,17.6,3],[.333,.367,5.6,20.6,2.8]],bridge:[.35,23.4,1],masts:[[.376,38,'p',0]]})
// Light carriers without an island
const zuiho=at(soryu,{L:205.5,B:18.2,island:0,deck:[[0,8.6]],flight:{wing:['zero44','kate'],from:.07,to:.96,high:14.4,wide:23,hangar:[.2,.93],trunks:[[.47,5.4,11.8]],lifts:[.3,.7]},guns:pairs([.3,.68],11.4,11.2,'j5a'),houses:[],bridge:undefined,funnels:[[.47,5,4,0]],masts:[]})
const chitose2=at(zuiho,{L:192.5,B:20.8,flight:{...zuiho.flight,trunks:[[.5,5.4,11.8]]},funnels:[[.5,5,4,0]]})
// Battleships of Japan with the tall pagoda foremast
const pagoda=(f,y,to,w=9)=>Array.from({length:6},(_,i)=>{const h=(to-y)/6;return [f-.021+i*.002,f+.021-i*.0022,w-(i%2?2.6:0)-i*.5,y+h*i,h]})
const kongo={L:222,B:31,paint:iron,deck:[[0,9.2],[.75,6.6]],guns:[[.2,0,10,0,'j14'],[.265,0,13,0,'j14'],[.665,0,11.4,180,'j14'],[.82,0,7.6,180,'j14'],...pairs([.4,.45,.51,.56],11.4,12.6,'j5a')],funnels:[[.415,6.4,5,27],[.51,6.4,5,27]],masts:[[.585,38,'t',22]],
  houses:[[.305,.6,12,9.2,3.2],...pagoda(.335,12.4,38),[.57,.62,7,12.4,6]],battery:[[.33,.62,6,6.2,'c6']],boats:[.46,.5,12.8]}
const kirishima=kongo
const nagato=at(kongo,{L:224.9,B:34.6,guns:[[.215,0,10,0,'j16'],[.285,0,13.2,0,'j16'],[.735,0,12.6,180,'j16'],[.805,0,8,180,'j16'],...pairs([.46,.6],12.4,12.6,'j5a')],funnels:[[.49,7.4,6,28]],masts:[[.59,40,'t',24]],houses:[[.325,.7,13,9.2,3.2],...pagoda(.375,12.4,41,11),[.57,.63,8,12.4,7]]})
// The six barbettes kept their stations after the stern extension. Distances
// from the bow on the Yamashiro plans in shipyard/yamashiro/ship.js.
// Only Fusō reversed No. 3 to train forward after reconstruction.
const fusoClass=third=>at(kongo,{L:212.8,B:33.1,guns:[[.229,0,10,0,'j14'],[.292,0,13.4,0,'j14'],[.461,0,10.4,third,'j14'],[.612,0,11.2,180,'j14'],[.748,0,11.1,180,'j14'],[.812,0,7.6,180,'j14'],...pairs([.37,.54],11.4,13,'j5a')],funnels:[[.56,6.4,5.4,27]],masts:[[.703,38,'t',22]],
  houses:[[.33,.397,11,9.2,3.2],...pagoda(.355,12.4,43),[.501,.58,10,9.2,2.6],[.696,.719,8,9.2,9]],battery:[[.27,.68,7,6.2,'c6']],boats:[.506,.54,12]})
const fuso=fusoClass(0),yamashiro=fusoClass(180)
const ise=at(kongo,{L:219.6,B:33.8,deck:[[0,9.2]],guns:[[.165,0,10,0,'j14'],[.235,0,13,0,'j14'],[.545,0,13.4,180,'j14'],[.61,0,10.4,180,'j14'],...pairs([.33,.42,.47],11.4,12.6,'j5a')],funnels:[[.425,6.4,5.4,27]],masts:[[.64,34,'t',22]],
  houses:[[.27,.52,12,9.2,3.2],...pagoda(.31,12.4,40),[.67,.985,22,9.2,5],[.665,.99,25,14.2,.7]],battery:undefined,boats:undefined})
// Cruisers and destroyers of Japan
const tone={L:201.6,B:19.4,paint:iron,deck:[[0,8.8],[.7,6.2]],guns:[[.13,0,9.6,0,'j8'],[.19,0,12.2,0,'j8'],[.25,0,9.8,180,'j8'],[.305,0,12.4,180,'j8'],...pairs([.45,.52],8,12,'j5a')],funnels:[[.46,8,4.4,24]],masts:[[.44,38,'t',0],[.63,34,'t',0]],
  houses:[[.34,.6,9,8.8,3],[.35,.41,9,11.8,3],[.355,.4,8,14.8,3],[.36,.395,7,17.8,2.8]],bridge:[.375,20.6,1],boats:[.53,.58,11.8],cranes:[[.66,1]],tubes:[.68]}
const mogami={L:203.9,B:20.2,paint:iron,deck:[[0,8.6],[.76,6.2]],guns:[[.15,0,9.4,0,'j8'],[.205,0,9.6,0,'j8'],[.265,0,12.2,0,'j8'],[.74,0,11.8,180,'j8'],[.8,0,7.4,180,'j8'],...pairs([.46,.54],8.4,12,'j5a')],funnels:[[.46,9,4.8,25]],masts:[[.43,38,'t',0],[.6,34,'t',0]],
  houses:[[.3,.7,9.6,8.6,3],[.32,.39,9,11.6,3],[.325,.38,8,14.6,3],[.33,.375,7,17.6,2.8]],bridge:[.35,20.4,1],boats:[.5,.54,11.8],cranes:[[.64,1]],tubes:[.62]}
const mogami44=at(mogami,{guns:[mogami.guns[0],[.205,0,9.6,0,'j8'],[.265,0,12.2,0,'j8'],...pairs([.46,.54],8.4,12,'j5a')]})
const takao=at(mogami,{L:203.8,B:20.7,guns:[[.14,0,9.4,0,'j8'],[.2,0,12.2,0,'j8'],[.255,0,9.6,0,'j8'],[.76,0,11.6,180,'j8'],[.82,0,7.4,180,'j8'],...pairs([.47,.55],8.4,12,'j5a')],funnels:[[.45,7,4.4,26],[.53,4.6,3.6,24]],masts:[[.41,34,'p',0],[.62,38,'t',0]],
  houses:[[.29,.7,9.6,8.6,3],[.295,.395,13,11.6,3.4],[.3,.39,12,15,3.4],[.305,.38,10.4,18.4,3.2],[.31,.37,8.6,21.6,2.8]],bridge:[.34,24.4,1]})
const myoko=at(mogami,{L:203.8,B:20.7,guns:takao.guns,funnels:[[.42,7,4.4,26],[.51,5,4,24]],masts:[[.385,36,'p',0],[.62,38,'t',0]]})
const nagara={L:162.1,B:14.2,paint:iron,deck:[[0,7.4],[.26,5]],guns:[[.31,5,5.4,60,'j55'],[.31,-5,5.4,-60,'j55']],single:[[.12,7.8,0,'j55'],[.175,10,0,'j55'],[.73,7.6,180,'j55'],[.8,5.4,180,'j55'],[.87,5.4,180,'j55']],funnels:[[.4,3.8,3,20],[.47,3.8,3,20],[.54,3.8,3,20]],masts:[[.31,36,'t',22],[.66,34,'t',0]],
  houses:[[.2,.29,7,7.4,2.8],[.21,.27,6.4,10.2,2.8],[.21,.265,5.6,13,2.6],[.6,.78,5,5,2.6]],bridge:[.235,15.6,1],boats:[.36,.56,7.4],tubes:[.58]}
const agano=at(tone,{L:174.5,B:15.2,guns:[[.17,0,9,0,'j61'],[.235,0,11.6,0,'j61'],[.79,0,7.4,180,'j61'],...pairs([.52],6.4,10,'j5a')],funnels:[[.44,9,3.8,22]],masts:[[.4,34,'t',0],[.6,32,'t',0]],houses:[[.28,.62,8,8.8,2.8],[.3,.37,7.6,11.6,3],[.305,.36,6.6,14.6,2.8]],bridge:[.33,17.4,1]})
const japan=[[[0,7.1],[.08,6.3],[.16,5.8],[.25,5.5]],[[.25,3.15],[.6,3],[1,3.1]]]
const kagero=trim({small:1,L:118.5,B:10.8,paint:iron,deck:[[0,6.8],[.24,4.2]],guns:[],single:[[.15,7.2,0,'j5'],[.73,6.8,180,'j5'],[.8,4.8,180,'j5']],funnels:[[.33,4.4,2.8,15],[.475,3.6,2.4,14]],masts:[[.29,26,'t',0],[.6,23,'t',0]],
  houses:[[.19,.275,6,6.8,2.4],[.2,.26,5.6,9.2,2.4],[.3,.52,3.6,4.2,2.2],[.6,.76,4.6,4.2,2.4]],bridge:[.23,11.6,1],boats:[.3,.4,6.8],tubes:[.41,.56]},...japan,[[.155,0,0,'j5'],[.745,5.65,180,'j5'],[.825,0,180,'j5']])
const fubuki=trim(kagero,...japan,[[.16,0,0,'j5'],[.76,5.65,180,'j5'],[.84,0,180,'j5']],{L:118.4,B:10.4,masts:[[.3,27,'t',0],[.6,23,'t',0]],tubes:[.415,.575,.64]})
const akizuki=trim(kagero,[[0,7.6],[.08,6.7],[.16,6.1],[.25,5.7]],japan[1],[[.135,0,0,'j5'],[.198,8.1,0,'j5'],[.752,5.8,180,'j5'],[.828,0,180,'j5']],{L:134.2,B:11.6,funnels:[[.42,6,3.2,16]],tubes:[.52]})

export const pacific={yorktown,essex,independence,casablanca,northampton,portland,astoria,pensacola,atlanta,cleveland,sims,benham,porter,fletcher,sumner,butler,ptboat,iowa,colorado,maryland,westvirginia,mississippi,tennessee,pennsylvania,
  akagi,kaga,soryu,hiryu,zuikaku,zuiho,chitose2,kirishima,nagato,fuso,yamashiro,ise,yamato,musashi,tone,mogami,mogami44,takao,myoko,nagara,agano,kagero,fubuki,akizuki}
export const pacificGuns={c51:[2.2,2.6,2.2,1,4.7,.14,60],u5h:[4,3,2.8,1,3,.13,150],u5:[4.2,3,3,1,3.8,.15,150],u5o:[1.6,1.8,1.8,1,3,.14,110],u52:[4.6,4.2,3,2,3.6,.15,150],q28:[2.4,2.4,1.6,2,1.4,.08,150],q40:[2.4,2.4,1.8,2,1.8,.09,150],pt:[1,1,.8,1,4.4,.3,10],u6:[8,6.8,2.8,3,5.4,.2,140],u8:[8.8,7.4,2.8,3,8.4,.26,140],u82:[8,6.4,2.8,2,8.4,.26,140],
  u14:[13.4,11,3.4,3,12.4,.46,140],u162:[12.6,9.6,3.4,2,12.8,.5,140],
  j18:[16.6,14.4,4.4,3,15.6,.62,140],j16:[13.4,11,3.8,2,13.4,.54,140],j14:[12,9.6,3.4,2,11.6,.46,140],j8:[7.4,6,2.6,2,7.2,.26,140],j8s:[2.4,2.6,2.2,1,6,.24,60],j61:[8,7,2.8,2,6.8,.22,140],j55:[2.6,2.8,2.2,1,4.8,.16,130],j5:[4.8,4,2.8,2,4,.16,150],j5a:[2.4,3,2,2,3.4,.13,120],a25:[1.5,1.7,1.5,3,1.7,.045,85]}
