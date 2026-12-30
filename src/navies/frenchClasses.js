// French warships of both World Wars. Fields of a class: see ../steelShip.js and ../steelClasses.js.
// Ships in service in 1914: turrets, funnels, masts and casemates are measured on the small profiles and deck plans of the Naval Annual 1915 (docs/ships.md), length and beam are published ones.
// Later ships follow published measures and descriptions. Houses, platforms and heights are set by hand.
import {frenchTower} from '../steelTowers.js'
import {classOf} from '../steelShip.js'
import {at,plate,mid,wings,sides,tower,tops,tumble} from './latinParts.js'

const war={grey:[.155,.18,.205],hull:[.13,.155,.18],deck:[.31,.235,.15]},late={grey:[.2,.228,.25],hull:[.18,.206,.23],deck:[.3,.23,.145]}

// Dreadnoughts
let p=plate(809,222)
const courbet={L:166,B:27,paint:war,ram:1,deck:[[0,8],[p(330),5.8]],guns:[...mid([[p(705),9.6],[p(664),12.2],[p(371),9],[p(335),6.8]],'f30'),...wings([[p(514),9.6,9,0]],'f30')],
  funnels:[[p(598),4.4,3.6,22.5],[p(563),4.4,3.6,22.5],[p(481),4.4,3.6,22.5]],masts:[[p(539),49,'p',31],[p(399),47,'p',29]],
  houses:[[p(652),p(470),9,8,2.7],[p(650),p(570),8,10.7,2.8],[p(410),p(388),10,8,2.8]],bridge:[p(640),13.5,2],drums:[...tops([[p(539),25,2.3],[p(399),23,2.2]]),[p(640),0,8,15.4,2.6,2.6]],finders:[[p(640),15.4,2,2.6]],
  battery:[[p(662),p(645),3,5,'c6'],[p(575),p(550),3,5,'c6'],[p(470),p(445),3,5,'c6'],[p(356),p(342),2,4,'c6'],[.3,.62,3,8.2,'q3']],boats:[.44,.5,11.4],cranes:[[.47,1],[.47,-1]],nets:1}
p=plate(819,218)
const bretagne=at(courbet,{B:26.9,deck:[[0,7.8],[p(318),5.7]],guns:mid([[p(708),9.4],[p(663),12],[p(528),10.4,0],[p(385),9.6],[p(340),6.8]],'f34d'),
  funnels:[[p(594),5.6,4.2,22],[p(484),5.2,4.2,22]],masts:[[p(616),48,'t',29],[p(411),48,'p',28]],houses:[[p(652),p(576),9,7.8,2.7],[p(650),p(612),8,10.5,2.8],[p(506),p(440),10,7.8,2.6],[p(428),p(405),9,7.8,3]],bridge:[p(634),13.3,2],
  drums:[...tops([[p(616),22,2.2],[p(411),21,2.2]]),[p(634),0,7.8,15.2,2.6,2.6]],finders:[[p(634),15.2,2,2.7]],battery:[[p(692),p(684),2,5,'c6'],[p(642),p(627),2,5,'c6'],[p(570),p(538),3,5,'c6'],[p(480),p(465),2,5,'c6'],[p(390),p(352),2,4.6,'c6'],[.3,.55,2,8,'q3']],boats:[.51,.58,11],cranes:[[.545,1],[.545,-1]]})
// As rebuilt before the Second World War: a tripod with directors one above the other, one leaning cap less, light guns. The Lorraine lost her middle turret for aircraft.
const provence=at(bretagne,{paint:late,nets:0,masts:[[p(616),46,'t',30],[p(411),40,'p',24]],drums:[...tops([[p(616),25,3],[p(616),29.4,2.6],[p(411),20,2.4]]),[p(634),0,7.8,15.2,2.6,2.6]],finders:[[p(616),31.6,2.2,3.8],[p(634),15.2,2,2.7],[p(411),24.6,2,2.6]],
  battery:[[p(642),p(627),2,5,'c6'],[p(570),p(538),3,5,'c6'],[p(480),p(465),2,5,'c6'],[p(390),p(352),2,4.6,'c6']],guns:[...bretagne.guns,...sides([p(585),p(560),p(470),p(450)],8.4,10.6,'f75')],houses:[...bretagne.houses,[p(648),p(608),10,16.4,2.6],[p(646),p(614),8,19,2.5]]})
const lorraine=at(provence,{guns:[...provence.guns.filter(g=>g[4]!=='f34d'||Math.abs(g[0]-.484)>.01),...sides([p(500),p(556)],8.8,12.6,'f10t')],houses:[...provence.houses,[p(560),p(500),17,7.8,7]],catapult:[p(528),15],cranes:[[p(575),1],[p(575),-1]]})
const oldCourbet=at(courbet,{paint:late,nets:0,funnels:[[plate(809,222)(580),8.6,4.2,23],[plate(809,222)(481),4.4,3.6,22.5]],masts:[[.4,44,'t',29],[.7,38,'p',22]],drums:[...tops([[.4,24,2.8],[.4,28.4,2.5],[.7,19,2.4]]),[.288,0,8,15.4,2.6,2.6]],finders:[[.4,30.6,2.2,3.6],[.288,15.4,2,2.7]],
  guns:[...courbet.guns,...sides([.33,.46,.6],8.6,10.8,'f75')]})

// The last before the dreadnoughts
p=plate(922,98)
const danton={L:146.6,B:25.8,lines:tumble(25.8,0.05),paint:war,ram:1,deck:[[0,7.6],[p(290),5.7]],guns:[...mid([[p(765),8.8],[p(258),6.8]],'f30d'),...wings([[p(672),7.7,8.8],[p(545),9.4,8.8,0],[p(380),7.7,8.8]],'f24')],funnels:[[p(670),4,3.3,20.6],[p(631),4,3.3,20.6],[p(591),3.6,2.7,20.6],[p(410),3.6,2.7,20.6],[p(370),4,3.3,20.6]],
  masts:[[p(710),41,'p',28],[p(328),44,'p',27]],houses:[[p(742),p(692),12,7.6,2.8],[p(738),p(694),9,10.4,2.6],[p(362),p(300),10,7.6,2.8],[p(465),p(445),5,7.6,3]],bridge:[p(724),13,1],drums:tops([[p(710),21,2.4],[p(328),20,2.2]]),finders:[[p(730),14.6,1.8,2.2]],
  battery:[[p(720),p(700),2,8.2,'c7f'],[p(612),p(588),2,5.6,'c7f'],[p(505),p(480),2,5.6,'c7f'],[p(332),p(310),2,5.6,'c7f']],boats:[p(570),p(430),12.4],cranes:[[p(480),1],[p(480),-1]],nets:1}
const patrieDeck=x=>[[0,7.4],[x,5.1]]
p=plate(895,97)
const patrie={L:135.3,B:24.3,lines:tumble(24.3,0.07),paint:war,ram:1,deck:patrieDeck(p(292)),guns:[...mid([[p(742),9.6],[p(242),6.6]],'f30d'),...wings([[p(627),6.8,9.2],[p(516),9.6,9,0],[p(361),6.8,9]],'f16t')],funnels:[[p(634),4.2,3.6,20],[p(581),4.6,3.8,20],[p(351),4.2,3.6,20]],
  masts:[[p(676),42,'h',26],[p(308),41,'p',24]],houses:[[p(714),p(655),10,7.4,2.8],[p(708),p(660),8,10.2,2.8],[p(336),p(268),9,7.4,2.8],[p(330),p(280),6.6,10.2,2.4],[p(440),p(424),4,7.4,6]],bridge:[p(690),13,1],drums:tops([[p(308),17,2.2]]),
  battery:[[p(738),p(730),1,5.2,'c6'],[p(495),p(485),1,4.2,'c6'],[p(392),p(380),1,4.2,'c6'],[.3,.7,5,7.7,'q3']],boats:[p(560),p(410),12.2],cranes:[[p(455),1],[p(455),-1]]}
p=plate(874,113)
const democratie=at(patrie,{L:133.8,deck:patrieDeck(p(322)),guns:[...mid([[p(728),9.6],[p(252),6.4]],'f30d'),...wings([[p(617),7,9.2],[p(514),9.2,9.2,0],[p(372),7,9.2]],'f19')],funnels:[[p(627),4.2,3.6,20],[p(575),4.6,3.8,20],[p(365),4.2,3.6,20]],masts:[[p(672),42,'h',26],[p(313),43,'p',26]],
  houses:[[p(708),p(655),10,7.4,2.8],[p(702),p(660),8,10.2,2.8],[p(345),p(290),9,7.4,2.8]],bridge:[p(690),13,1],battery:[[p(730),p(722),1,5.2,'c6'],[p(395),p(385),1,4.2,'c6'],[.3,.7,5,7.7,'q3']],boats:[p(560),p(410),12.2]})
p=plate(880,132)
const suffren={L:125.5,B:21.4,lines:tumble(21.4,0.1),paint:war,ram:1,deck:[[0,8],[p(440),6.2]],guns:[...mid([[p(718),9.4],[p(281),6.9]],'f30d'),...wings([[p(670),6.6,8.8],[p(542),8,8.6,0],[p(438),6.8,7.2]],'f16s')],funnels:[[p(608),3.8,3.2,20],[p(488),4.4,3.8,20]],masts:[[p(653),44,'h',25],[p(316),41,'h',18]],
  houses:[[p(690),p(635),9,8,3],[p(686),p(640),7.6,11,3],[p(355),p(310),8,6.2,2.8],[p(610),p(450),7,8,2.6]],bridge:[p(672),14,1],battery:[[p(605),p(500),2,4.4,'c6'],[p(660),p(400),3,8.4,'f9'],[.3,.7,4,10.8,'q3']],boats:[p(585),p(450),12],cranes:[[p(530),1],[p(530),-1]]}
p=plate(840,132)
const charlemagne={L:117.7,B:20.3,lines:tumble(20.3,0.13),paint:war,ram:1,deck:[[0,7.4],[p(255),4.6]],guns:mid([[p(668),8.6],[p(287),8]],'f30d'),funnels:[[p(557),3.8,3.2,19.5],[p(465),3.8,3.2,19.5]],masts:[[p(610),36,'h',23],[p(330),34,'h',22]],
  houses:[[p(645),p(320),9.4,7.4,2.6],[p(640),p(590),8,10,2.6],[p(350),p(318),7,10,2.4]],bridge:[p(622),12.8,1],battery:[[p(610),p(395),5,5,'c6'],[p(600),p(370),4,7.8,'f9'],[p(640),p(330),4,10.4,'q3']],boats:[p(575),p(400),12.4],cranes:[[p(505),1],[p(505),-1]]}
// Single turrets in a lozenge, one at each end and one on each side
p=plate(823,133)
const carnot={L:114,B:21.5,lines:tumble(21.5,0.17),paint:war,ram:1.4,deck:[[0,7],[p(330),4.4]],guns:[...mid([[p(682),8.4],[p(260),5.8]],'f30s'),...wings([[p(486),9,6.8,0]],'f27'),...wings([[p(650),7,7.6],[p(521),9.4,5.4,0],[p(454),9.4,5.4,180],[p(290),7,5.4]],'f14t')],funnels:[[p(572),4.4,3.6,18.5],[p(421),5,4.2,18.5]],
  masts:[[p(647),40,'h',22],[p(289),36,'p',18]],houses:[[p(665),p(330),6.4,7,2.6],[p(664),p(625),7,9.6,2.6],[p(340),p(275),5,7,2.4]],bridge:[p(640),12.4,1],battery:[[.35,.68,4,9.8,'q3']],boats:[p(555),p(400),11.6],cranes:[[p(500),1],[p(500),-1]]}
const martel=at(carnot,{L:115.5,B:21.7,lines:tumble(21.7,0.2),masts:[[.265,36,'h',25],[.745,34,'h',23]],funnels:[[.375,4.4,3.6,18.5],[.6,4.4,3.6,18.5]],guns:[...mid([[.2,8.6],[.815,6]],'f30s'),...wings([[.485,9,6.8,0]],'f27'),...wings([[.255,6.6,7.8],[.42,9.2,5.4,0],[.545,9.2,5.4,180],[.72,6.6,5.6]],'f14t')]})
const jaureguiberry=at(carnot,{L:108.5,B:22.2,lines:tumble(22.2,0.2),masts:[[.285,38,'h',24],[.735,34,'p',18]],funnels:[[.4,4.4,3.6,18.5],[.6,4.4,3.6,18.5]],guns:[...mid([[.17,8.4],[.83,6]],'f30s'),...wings([[.5,9.4,6.8,0]],'f27'),...wings([[.27,7,7.8],[.72,7,6]],'f14d')]})
const bouvet=at(carnot,{L:122.4,B:21.4,lines:tumble(21.4,0.18),deck:[[0,7.2],[.74,4.7]],masts:[[.27,39,'h',25],[.715,37,'h',23]],funnels:[[.375,4.6,3.8,19.5],[.615,4.6,3.8,19.5]],guns:[...mid([[.185,8.8],[.83,6.2]],'f30s'),...wings([[.5,9,7,0]],'f27'),...wings([[.255,6.8,8],[.42,9.2,6,0],[.58,9.2,6,180],[.725,6.8,6]],'f14t')],
  houses:[[.225,.745,6.6,7.2,2.6],[.23,.3,7.4,9.8,2.6],[.69,.75,6.4,9.8,2.4]],bridge:[.25,12.6,1],boats:[.41,.59,12]})
const massena=at(bouvet,{L:112.7,B:20.3,lines:tumble(20.3,0.2),funnels:[[.375,3.8,3.2,19],[.455,3.8,3.2,19],[.6,3.8,3.2,19]],masts:[[.28,37,'h',23],[.73,35,'h',21]]})
// One high forward part and an after deck almost at the water
p=plate(795,165)
const henri={L:108,B:22.2,lines:tumble(22.2,0.16),paint:war,ram:1,deck:[[0,7.2],[p(375),2]],guns:mid([[p(640),9.2],[p(298),3.4],[p(343),6.6,180,'f14t']],'f27'),funnels:[[p(542),3.4,3,18.4],[p(497),3.4,3,18.4]],masts:[[p(587),34,'h',22],[p(427),29,'p',11]],
  houses:[[p(610),p(395),8,7.2,2.5],[p(606),p(565),7.4,9.7,2.6],[p(375),p(325),7.4,2,4.4]],bridge:[p(600),12.4,1],battery:[[p(505),p(430),2,3,'c6'],[p(500),p(440),1,7.4,'f14s'],[.3,.55,3,9.8,'q3']],boats:[p(560),p(410),10.8],cranes:[[p(480),1],[p(480),-1]]}

// Fast battleships and carriers
const dunkerque=classOf('dunkerque'),richelieu=classOf('richelieu')
const foundations={forms:[],drums:[],finders:[],struts:[],lamps:[],paint:late}
const strasbourg=frenchTower(at(dunkerque,foundations),'strasbourg')
// The completed Jean Bart had bulges and an AA battery in place of the
// seaplane installation. Keep the same main and secondary turret stations.
const jeanbart=frenchTower(at(richelieu,{...foundations,B:35.5,aviation:null,boats:[.525,.58,13.2],
  houses:[...richelieu.houses,[.799,.89,15.7,6.6,3]],
  lines:richelieu.lines.map(([f,d,w])=>[f,d,w+1.25*Math.max(0,Math.min(1,(f-.15)*5,(.85-f)*5))]),
  guns:[...richelieu.guns.slice(0,5),...sides([.425,.467,.509,.551,.593,.635],13.45,10,'f10t'),
    ...sides([.399,.487,.612,.657],9,13.15,'f57'),...sides([.79,.833,.874],6.5,10,'f57')]}),'jeanbart')
const bearn={L:182.6,B:27.1,paint:{...late,flight:[.2,.21,.2]},rise:[.5,.2],deck:[[0,9.4]],open:1,island:16.6,flight:{wing:[],from:.015,to:.985,high:15.6,wide:27,us:1,hangar:[.14,.88],lifts:[.2,.5,.8]},guns:[],battery:[[.16,.205,2,5.4,'c6'],[.8,.85,2,4.6,'c6']],
  houses:[[.385,.475,5.4,15.6,2.8],[.39,.45,5.2,18.4,2.8],[.395,.43,4.6,21.2,2.4]],bridge:[.41,23.6,1],funnels:[[.505,9,6,27]],masts:[[.445,42,'t',29]],cranes:[[.56,1]]}
const teste={L:167,B:27,paint:late,clipper:2.4,rise:[2,.3],deck:[[0,9.4],[.8,7.6]],guns:[...mid([[.15,10.4],[.225,13],[.79,11.4,180]],'f10s'),...sides([.33,.41,.49,.57,.7],11.4,13.4,'f10s')],funnels:[[.505,7.4,5.2,28.5]],masts:[[.335,40,'t',27],[.665,34,'p',0]],
  houses:[[.255,.765,24,9.4,3.6],[.265,.33,13,13,2.8],[.39,.74,15.6,13,7.6],[.47,.54,10,20.6,3]],bridge:[.29,15.8,2],cranes:[[.375,1],[.375,-1],[.6,1],[.6,-1],[.96,0]],boats:[.36,.39,14],
  struts:[[[.4,11,13],[.47,11,13.4],.5],[[.62,11,13],[.69,11,13.4],.5]],finders:[[.29,21.6,2,2.4]],lamps:[[.47,5,24],[.54,-5,24]]}

export const french={courbet,bretagne,provence,lorraine,oldCourbet,danton,patrie,democratie,suffren,charlemagne,carnot,martel,jaureguiberry,bouvet,massena,henri,strasbourg,jeanbart,bearn,teste}
// House length, breadth and height, barrels, how far they reach, their radius, how far the mounting trains
export const frenchGuns={f34d:[11,8.6,3.1,2,12.2,.42,135],f30:[10,7.4,2.9,2,10.8,.38,135],f30d:[8.6,6.8,2.9,2,9.2,.38,130],f30s:[8,6.6,2.9,1,11,.4,130],f27:[6.8,5.8,2.7,1,9.4,.35,110],f24:[7.6,5.6,2.6,2,8.4,.3,120],f19:[5.6,4.4,2.4,1,7,.25,115],f16t:[5.6,4.6,2.3,2,5.4,.19,115],f16s:[5.1,4,2.2,1,5.4,.19,115],
  f14t:[5,3.8,2.2,1,4.6,.16,115],f14d:[5.4,4.6,2.3,2,4.6,.16,115],f14s:[3.4,2.8,2.1,1,5,.15,130],f9:[1.4,1.5,1.3,1,3.6,.09,110],c7f:[1.4,1.4,1.4,1,3.6,.09,60],f75:[1.8,2,1.7,1,3,.08,150],f10s:[3,2.6,2,1,3.6,.11,150],f10t:[4.2,3.8,2.3,2,4,.11,150],f57:[3.4,3,2,2,2.9,.07,160]}
