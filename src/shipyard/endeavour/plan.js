import {round,lineAt} from '../../resolution/plan.js'
import {fromLevels} from '../shape.js'
import {spar,step} from '../rig.js'

/**
 * Cook's bark Endeavour as measured on the Admiralty draughts in Royal Museums Greenwich, in feet.
 * ZAZ7844: side with decks and masts, 1768. ZAZ6588: the same hull drawn clean, with frames and waterlines. ZAZ6593: all decks, July 1768.
 * ZAZ6594: all decks after the refit at Woolwich, with a table of masts and yards, 16 October 1771.
 * The points are pixels of the published pictures, 1280 wide, and become feet here.
 */
const fx=x=>(x-358.6)/7.97,fz=y=>(282.5-y)/7.97,lx=x=>(x-393)/7.76,lz=y=>(403-y)/7.76
/** Places on the deck plans of 1768 and 1771. */
export const dx=x=>(x-232.6)/8.5,wx=x=>(x-341)/8.5
const F=list=>round(list.map(([x,y])=>[fx(x),fz(y)]),3),Z=list=>list.map(([x,y])=>[lx(x),lz(y)]),H=list=>round(list.map(([x,y])=>[lx(x),(553.5-y)/7.76]),3),D=(list,mid)=>round(list.map(([x,y])=>[dx(x),(mid-y)/8.5]),3)
export const side=(x,y)=>[fx(x),fz(y)]
export const masts={mizzen:17,main:40.5,fore:84.1}
export const recorded={deck:97+8/12,breadth:29+2/12}

export const lowerDeck=F([[352,172],[418,176],[466,178],[530,179.5],[620,181],[700,181.5],[780,181],[880,179.5],[960,178],[1040,175],[1137,171]])
export const afterFall=F([[322,125],[400,129],[465,132],[540,136],[620,138],[700,140]])
export const foreFall=F([[985,141],[1040,140],[1141,138]])
export const quarterDeck=F([[295,59],[400,68],[465,76],[540,84],[600,89],[645,92],[735,97]])
export const mainDeck=F([[700,119.5],[750,120],[860,119],[920,116.5],[990,112]])
export const forecastle=F([[987,109],[1040,104.5],[1100,101],[1143,99]])
export const platform=[[17,7.2],[31,7.1]],forePlatform=[[84,7.2],[94,7.4]]
export const floor=[[.6,2.2],[6,1.9],[14,1.6],[24,1.35],[40,1.2],[66,1.2],[78,1.35],[86,1.7],[90,2.6]]
export const outlines={
  quarter:[...D([[163,143],[240,132],[293,124.5],[345,117.5],[395,111.5],[448,106],[498,102],[560,97],[622,95]],192),...D([[626,83],[700,80.5],[800,80.5],[903,83],[960,88],[1000,98],[1020,109],[1040,129],[1050,148],[1058,172],[1061,190]],192)],
  fall:D([[200,357],[260,342],[320,330],[400,321],[480,314.5],[560,311.5],[700,310],[903,312],[960,316],[1000,324],[1030,346],[1050,378],[1060,415],[1062,429]],431),
  lower:D([[228,679],[230,660],[236,636],[250,614],[270,600],[300,586],[340,577],[390,571],[480,565],[560,561],[700,559],[860,559],[940,562],[980,571],[1010,585],[1035,609],[1050,638],[1056,660],[1059,680]],682),
  hold:[[-.4,.5],[2,2.2],[5,4.4],[10,7.4],[18.8,10.6],[30,12.6],[42,13.6],[60,13.8],[76,13.4],[85,12],[88,10],[90,7.7],[92.6,3.5],[93.8,.4]]}
/** Half-breadths of the waterlines, of the greatest breadth and of the top of the side. */
const water={
  floor:H([[488,552],[546,518],[592,506],[640,499],[700,493],[800,491.5],[958,492],[1003,494],[1050,499],[1090,508],[1110,516],[1130,529],[1145,545]]),
  w1:H([[416,550.5],[453,545],[480,537],[498,529],[520,519],[546,500],[570,486],[592,474],[610,469],[640,463],[684,459],[732,457.5],[900,458],[958,461],[985,466],[1003,471],[1015,477],[1040,494],[1050,505],[1060,514],[1080,533],[1096,547],[1100,550.5]]),
  w2:H([[411,550.5],[430,543],[453,529],[480,510],[498,498],[520,487],[546,472],[570,464],[592,459],[640,452],[700,448],[780,446.5],[900,446.5],[958,447],[1003,449],[1040,457],[1055,465],[1075,479],[1085,490],[1096,511],[1105,527],[1118,550.5]]),
  w3:H([[406,550.5],[410,545],[430,527],[453,503],[470,488],[498,470],[520,463],[546,457],[570,452],[592,449],[640,444.5],[700,442],[900,442],[1003,444],[1050,448],[1080,456],[1090,464],[1100,479],[1113,497],[1120,515],[1132,550.5]]),
  w4:H([[398,550.5],[407,527],[420,508],[430,497],[453,476],[475,465],[500,456.5],[546,451],[592,447],[640,443.5],[700,441],[900,441],[1003,442.5],[1050,446],[1090,455],[1110,470],[1120,488],[1130,512],[1138,540],[1140,550.5]]),
  wide:H([[360,489],[380,481],[407,473],[430,467],[453,463],[498,455],[546,450],[592,446.5],[640,443],[684,441],[732,440],[910,440],[958,441],[1003,441.5],[1040,443],[1070,447],[1096,452],[1110,457],[1125,466],[1135,475],[1145,490],[1150,505],[1154,525],[1158,543],[1159,550.5]]),
  high:H([[350,491],[407,474],[453,465],[498,458],[546,453],[592,450],[640,447],[732,444],[910,444],[958,445],[1040,447],[1096,455],[1125,469],[1145,492],[1154,526],[1159,550.5]]),
  top:H([[337,496],[360,490],[407,483],[453,477],[498,471],[546,466],[592,462],[640,458],[700,455],[780,452.5],[900,452.5],[958,453],[1003,454],[1050,456],[1090,462],[1110,470],[1130,485],[1140,498],[1148,514],[1155,535],[1159,550.5]])}
const L=list=>round(Z(list),3)
const level={w1:L([[395,377],[700,380.5],[1108,384]]),w2:L([[395,356],[700,359],[1130,363]]),w3:L([[395,334.5],[700,338],[1140,342]]),w4:L([[395,313],[700,317],[1150,321.5]]),wide:L([[360,262],[400,266],[453,276],[546,288],[640,295],[760,298],[958,296],[1050,288],[1155,272]]),high:L([[360,240],[407,249],[498,262],[640,272],[780,275],[958,271],[1050,262],[1155,240]])}
const at=l=>x=>lineAt(l,x)
export const lines={
  waleLow:F([[340,160],[362,163],[400,170],[480,181],[560,188],[640,194],[740,197],[880,197],[960,194],[1040,187],[1090,179],[1137,169],[1150,166]]),
  waleHigh:F([[340,133],[362,140],[400,148],[500,163],[600,172],[700,176.5],[880,177],[960,175],[1040,166],[1090,158],[1137,148],[1150,145]]),
  channel:F([[306,78],[390,93],[480,107],[530,112],[600,118],[680,121],[760,123],[880,121],[920,119],[1000,113],[1040,109],[1090,101],[1145,86],[1152,84]]),
  after:F([[290,48],[300,50],[400,61.5],[480,71],[560,79.5],[640,86.5],[735,93]]),
  fore:F([[736,112],[860,110],[920,107],[980,103],[1040,95],[1080,89],[1110,80],[1143,70],[1156,66]]),
  /** Open rails above the side. */
  railAfter:F([[299,40],[400,51],[480,59],[560,66],[640,72],[735,76]]),railWaist:F([[737,95],[860,92],[923,87]])}
export const step1=fx(735)
export const railAt=x=>lineAt(x<=step1?lines.after:lines.fore,x)
export const section=fromLevels([{z:.45,half:water.floor.map(([x,h])=>[x,h*.45])},{z:x=>Math.min(1.5,lineAt(level.w1,x)-.9),half:water.floor.map(([x,h])=>[x,Math.min(h,lineAt(water.w1,x)*.86)])},{z:at(level.w1),half:water.w1},{z:at(level.w2),half:water.w2},{z:at(level.w3),half:water.w3},{z:at(level.w4),half:water.w4},{z:at(level.wide),half:water.wide},{z:at(level.high),half:water.high},{z:x=>railAt(x)+.05,half:water.top}],{keel:.5})
export const stations=[1.8,7.7,13.5,19.7,25.6,31.8,37.5,43.7,49.9,55.2,60.8,66.6,72.8,78.6,84.7,90.6]
/** Groove of the planks in stem and stern post, front of the stem, back of the post, stern. */
const rabbet={fore:F([[1144,86],[1141,120],[1139,150],[1137,168],[1131,190],[1127,200],[1113,225],[1098,248],[1080,278]]),aft:F([[357,165],[371,215],[386,275]])}
export const stem=F([[1155,66],[1154,90],[1152,120],[1149,160],[1142,195],[1130,220],[1113,247],[1092,282.5]])
export const post=[side(361,282.5),side(337,131)]
export const counter=[side(337,131),side(318,117.5),side(311,97),side(299,68),side(290,48)]
/** Lengths and thicknesses in the table of 1771, written there in yards and inches. */
const yards=(y,i,thick)=>spar(y*3+i/12,thick)
export const spars={main:yards(23,4,21),fore:yards(21,28,19.75),mizzen:yards(16,29,14.9),bowsprit:yards(11,12,19.6),mainTop:yards(13,19,12),foreTop:yards(12,28,12),mizzenTop:yards(8,10,8),mainGallant:yards(6,10,6),foreGallant:yards(5,26,5.75),jibboom:yards(11,15,9.9),
  mainYard:yards(15,34,13),foreYard:yards(14,26,11.75),crossjack:yards(13,14,7.75),gaff:yards(8,12,6.5),mainTopYard:yards(13,15,10.1),foreTopYard:yards(12,1,9),mizzenTopYard:yards(10,25,5.9),mainGallantYard:yards(10,20,5.9),foreGallantYard:yards(9,21,5.5),spritsailYard:yards(12,33,8.75)}
const channels=(a,b,l)=>()=>round(F(l),2),eyes=list=>list.map(fx)
const mast=m=>step({eye:.46,...m})
const below=by=>x=>lineAt(lines.channel,x)-by
export const rigged={
  mizzen:mast({x:masts.mizzen,heel:12.9,low:spars.mizzen,head:6.6,top:spars.mizzenTop,topHead:0,pole:11.17,wide:3.7,yards:[['crossjack',spars.crossjack],['mizzenTopYard',spars.mizzenTopYard]],sails:['','mizzenTopsail'],bare:[0],hoist:[54.6,80.4],shrouds:eyes([418,438,461,481]),foot:below(2.6),show:12,channel:channels(0,0,[[405,97],[490,107]])}),
  main:mast({x:masts.main,heel:1.4,low:spars.main,head:9.4,top:spars.mainTop,topHead:4.8,gallant:spars.mainGallant,pole:9.25,wide:5.2,yards:[['mainYard',spars.mainYard],['mainTopYard',spars.mainTopYard],['mainGallantYard',spars.mainGallantYard]],sails:['mainCourse','mainTopsail','mainGallantSail'],shrouds:eyes([571,599,617,634,653,671]),stays:eyes([534,551]),foot:below(4),show:23,channel:channels(0,0,[[525,112],[600,117.5],[682,121]])}),
  fore:mast({x:masts.fore,heel:2.6,low:spars.fore,head:8.8,top:spars.foreTop,topHead:4.5,gallant:spars.foreGallant,pole:8.25,wide:4.9,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard],['foreGallantYard',spars.foreGallantYard]],sails:['foreCourse','foreTopsail','foreGallantSail'],shrouds:eyes([929,948,966,985,1004,1022]),stays:eyes([913]),foot:below(3.9),show:22,channel:channels(0,0,[[905,119.5],[1000,112],[1042,109]])})}
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0])))
  return {deck:lineAt(rabbet.fore.map(([x,z])=>[z,x]).reverse(),13.5)-lineAt(rabbet.aft.map(([x,z])=>[z,x]).reverse(),13.5),breadth:2*widest,plan:2*Math.max(...outlines.lower.map(q=>q[1])),later:wx(1172)-wx(341)}
}
