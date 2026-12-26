import {round,lineAt} from '../../resolution/plan.js'
import {fromLevels} from '../shape.js'
import {spar,steel,step} from '../rig.js'

/**
 * Bligh's armed vessel Bounty as measured on the Admiralty draughts in Royal Museums Greenwich, in feet.
 * ZAZ6665: side with decks and pots, body plan and waterlines, November 1787. ZAZ6668: all decks as fitted. ZAZ6666: racks and shelves of the garden, 1790.
 * The points are pixels of the published pictures and become feet here. The scale is that of the bar on each sheet.
 */
const fx=x=>(x-173)/10.72,fz=y=>(543-y)/10.72
/** Places on the deck plans. The second pair belongs to an enlarged part of the lower deck. */
export const dx=x=>(x-335)/11.9
export const gx=x=>x*.03064-1.5,gy=y=>(458-y)*.03064
const F=list=>round(list.map(([x,y])=>[fx(x),fz(y)]),3),H=list=>round(list.map(([x,y])=>[fx(x),(717-y)/10.72]),3),D=(list,mid)=>round(list.map(([x,y])=>[dx(x),(mid-y)/11.9]),3)
export const side=(x,y)=>[fx(x),fz(y)]
export const masts={mizzen:13.4,main:34.9,fore:71.2}
export const recorded={deck:84.5,breadth:24.25,hold:11+4/12}

export const lowerDeck=F([[173,398],[300,400],[450,403],[640,405],[780,405],[920,402],[1079,399]])
export const upperDeck=F([[84,302],[110,305],[220,321],[400,338],[540,345],[700,347],[820,345],[900,339],[1000,330],[1060,320],[1084,314]])
export const platform=[[11,7.1],[31,7.1]],forePlatform=[[59,7.2],[83,7.3]]
export const floor=F([[198,462],[250,489],[330,507],[420,519],[520,526],[700,529],[860,525],[920,517],[970,502],[1010,484],[1035,464]])
export const outlines={
  upper:D([[250,95],[400,74],[540,57],[700,47],[850,41],[1010,41],[1150,44],[1210,49],[1270,67],[1310,96],[1332,130],[1342,171]],171),
  lower:D([[331,471],[332,430],[338,403],[355,383],[400,367],[500,349],[630,336],[750,330],[900,329],[1050,331],[1130,335],[1200,343],[1260,362],[1300,392],[1325,430],[1337,471]],471),
  hold:D([[341,777],[342,735],[356,709],[390,691],[440,680],[515,662],[588,655],[661,652],[735,649],[900,645],[1050,642],[1085,643],[1163,645],[1230,657],[1290,690],[1322,735],[1331,777]],777)}
/** Half-breadths of the waterlines, of the greatest breadth and of the upper deck. */
const water={
  w1:H([[210,715],[254,706],[308,696],[340,684],[371,672],[420,656],[458,640],[490,627],[560,616],[640,613],[740,612],[800,615],[835,619],[870,628],[915,646],[950,665],[975,684],[1000,700],[1012,713]]),
  w2:H([[196,715],[220,706],[254,685],[290,660],[308,650],[340,633],[371,620],[400,612],[458,601],[500,597],[560,595],[740,594],[800,596],[860,599],[915,606],[950,614],[980,630],[1000,652],[1025,690],[1044,714]]),
  w3:H([[178,715],[186,700],[200,685],[217,662],[240,643],[265,630],[308,615],[371,605],[458,597],[560,591],[660,589],[800,589],[880,592],[915,595],[950,598],[980,604],[1000,612],[1025,635],[1050,680],[1064,714]]),
  wide:H([[150,690],[171,680],[195,658],[217,640],[254,624],[308,611],[371,602],[458,595],[560,590],[660,589],[800,589],[915,591],[980,598],[1010,611],[1035,631],[1058,664],[1070,693],[1078,716]]),
  top:H([[84,645],[122,640],[217,630],[308,620],[371,614],[458,608],[560,605],[720,604],[850,604],[915,606],[980,611],[1015,622],[1040,640],[1060,670],[1072,697],[1081,716]])}
const line=(a,b)=>x=>lineAt([[0,a],[84.5,b]],x)
export const lines={
  waleLow:F([[60,356],[121,357],[172,390],[200,398],[300,411],[400,420],[500,427],[600,429.5],[700,430],[820,428],[920,422],[1000,414],[1079,400],[1090,398]]),
  waleHigh:F([[60,340],[120,342],[172,362],[240,375],[400,389],[540,397],[700,400],[820,398],[920,391],[1000,382],[1083,368],[1090,367]]),
  strake:F([[60,315],[122,321],[260,338],[400,350],[600,359.5],[760,360],[900,355],[1000,345],[1060,337],[1085,332]]),
  deck:upperDeck,
  rail:F([[78,270],[95,276],[170,286],[260,298],[310,302],[400,309],[470,313],[540,317],[720,317],[840,313],[920,307],[1000,298],[1060,289],[1090,283]])}
export const railAt=x=>lineAt(lines.rail,x)
/** Below the lowest waterline the sections run into a V towards the ends. a is the share of its breadth there, a+b amidships. */
const low=(a,b)=>water.w1.map(([x,h])=>[x,h*(a+b*h/9.75)])
export const section=fromLevels([{z:.35,half:low(.18,.4)},{z:.7,half:low(.3,.5)},{z:()=>1.5,half:low(.55,.34)},{z:line(3,2.8),half:water.w1},{z:line(6.9,6.7),half:water.w2},{z:line(10.7,10.5),half:water.w3},{z:x=>Math.max(12.9,lineAt(lines.waleHigh,x)),half:water.wide},{z:x=>lineAt(upperDeck,x)-1.6,half:water.wide.map(([x,h])=>[x,h*.45+lineAt(water.top,x)*.55])},{z:x=>lineAt(upperDeck,x)+.1,half:water.top},{z:x=>railAt(x)+.05,half:water.top.map(([x,h])=>[x,h-.12])}],{keel:.5})
export const stations=[4,7.6,12.6,18.5,26.6,36.5,51.4,61.6,69.3,75.4,79.3]
export const stem=F([[1096,283],[1096,300],[1094,360],[1089,410],[1080,445],[1066,475],[1044,508],[1016,535],[1004,543]])
export const post=[side(196,543),side(152,374)]
/** Outline of the counter and the stern timbers, from the post up. */
export const counter=[side(152,374),side(133,363),side(121,357),side(113,350),side(106,335),side(101,320),side(93,303),side(84,287),side(78,270)]
export const cutwater=F([[1187,268],[1186,284],[1181,302],[1170,325],[1150,345],[1130,370],[1112,398],[1096,425],[1078,460],[1060,490],[1042,517],[1010,543]])
export const rabbet={fore:F([[1085,300],[1084,360],[1079,402],[1069,430],[1050,468],[1020,505],[990,528]]),aft:F([[158,362],[173,403],[216,543]])}
/** Main and mizzen mast have their recorded lengths. The rest follows the rules of Steel. */
const rule=steel(93.75,24.25,{big:false})
export const spars={...rule,main:spar(59,19.7),fore:spar(52.4,17.5),mizzen:spar(48,13.5),bowsprit:spar(34,19),jibboom:spar(26,9),gaff:spar(25,7),spritsailYard:spar(31,7)}
const eyes=list=>list.map(fx),mast=m=>step({eye:.42,...m}),below=by=>x=>lineAt(lines.strake,x)-by,channel=list=>()=>round(F(list),2)
export const rigged={
  mizzen:mast({x:masts.mizzen,heel:3.2,low:spars.mizzen,head:6.4,top:spars.mizzenTop,topHead:0,pole:8,wide:3.4,yards:[['crossjack',spars.crossjack],['mizzenTopYard',spars.mizzenTopYard]],sails:['','mizzenTopsail'],bare:[0],shrouds:eyes([250,280,305]),foot:below(3.4),show:12,channel:channel([[238,336.5],[316,344]])}),
  main:mast({x:masts.main,heel:1.7,low:spars.main,head:8.2,top:spars.mainTop,topHead:4.2,gallant:spars.mainGallant,pole:6,wide:4.8,yards:[['mainYard',spars.mainYard],['mainTopYard',spars.mainTopYard],['mainGallantYard',spars.mainGallantYard]],sails:['mainCourse','mainTopsail','mainGallantSail'],shrouds:eyes([398,416,446,471,503]),stays:eyes([513,525]),foot:below(2.4),show:22,channel:channel([[386,349],[460,353],[536,357]])}),
  fore:mast({x:masts.fore,heel:3.6,low:spars.fore,head:7.4,top:spars.foreTop,topHead:3.9,gallant:spars.foreGallant,pole:5.5,wide:4.5,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard],['foreGallantYard',spars.foreGallantYard]],sails:['foreCourse','foreTopsail','foreGallantSail'],shrouds:eyes([797,810,838,865,890]),stays:eyes([907,918]),foot:below(2.2),show:21,channel:channel([[786,359],[860,356],[930,351]])})}
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0]))),end=l=>lineAt(l.map(([x,z])=>[z,x]).sort((a,b)=>a[0]-b[0]),13.2)
  return {deck:end(rabbet.fore)-end(rabbet.aft),breadth:2*widest,plan:2*Math.max(...outlines.lower.map(q=>q[1])),hold:lineAt(lowerDeck,45)-lineAt(floor,45)}
}
