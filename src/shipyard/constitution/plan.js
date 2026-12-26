import {round,lineAt} from '../../resolution/plan.js'
import {fromLevels} from '../shape.js'
import {spar,step} from '../rig.js'

/**
 * USS Constitution, in feet. Hull, ports, channels and masts are measured on the Navy's tracing of the draught of 1794 (No. 14925),
 * rooms and fittings on the plans of the Boston Navy Yard of 1927 to 1931 (inboard profile 27772, decks 24422, 24423 and 22673),
 * masts and yards on the spar and rigging plan 21227. x starts at the after perpendicular, z at the top of the keel.
 */
const U=8.32
/** Side view and half-breadth plan of 1794. The unit follows from the printed waterlines, three feet apart. */
export const sx=px=>(px-168)/U,sz=py=>(382.5-py)/U
const side=(list,by=0)=>round(list.map(([x,y])=>[sx(x),sz(y)+by]),4)
const half=list=>round(list.map(([x,y])=>[sx(x),Math.max(.6,(628.5-y)/U)]),3)
/** Fittings of the later plans are placed by their distance from the mast next to them. */
export const masts={mizzen:sx(373),main:sx(748),fore:sx(1442)}
export const near=(mast,plan,unit)=>px=>masts[mast]+(px-plan)/unit

export const recorded={deck:174+10.5/12,breadth:43.5,mast:172}
/** Heights written on the draught: hold 14 feet 3 inches, 6 feet 4 inches between lower and gun deck, 7 feet above it. They place the decks below and above the gun deck. */
const deckSide=side([[168,157],[200,160],[300,166],[400,170],[500,174],[650,181],[850,186],[1000,186.5],[1200,186],[1300,184],[1400,181],[1580,174],[1640,170]])
const lift=(l,by)=>l.map(([x,z])=>[x,z+by])
/** The deck line on the draught is drawn at the side. In the middle a deck lies higher by its camber. */
export const gunDeck=lift(deckSide,.45)
export const sparDeck=lift(gunDeck,8.2)
export const berthDeck=lift(gunDeck,-7.55)
export const orlop=lift(berthDeck,-6.35)
export const floor=round([[7,11.6],[12,8.9],[20,6.5],[29,5],[37,4.1],[45,3.4],[54,2.8],[70,2.35],[90,2.2],[120,2.3],[135,2.8],[146,3.9],[154,5.4],[161,7.8],[166,10.6]],4)
const w4=half([[183,625],[313,616.8],[398,610],[500,597],[545,589.4],[589,582],[631.5,572.6],[692,557],[739,548],[798,539.7],[883,530.6],[966,525],[1050,523.8],[1125,526.8],[1180,531.5],[1260,544],[1340,562],[1399,580.6],[1470,602],[1526,624.7]])
const low=(most,power)=>w4.map(([x,h])=>[x,Math.max(.6,most*(h/12.6)**power)])
const upper=half([[95,508.5],[168,506],[220,500],[300,494],[400,488],[500,484],[650,477],[800,473],[950,471.5],[1150,471.5],[1260,472.5],[1320,475],[1420,481],[1482,489],[1540,502],[1585,530],[1620,580],[1637,616]])
const waist=[[0,8],[1.4,10.5],[3,12],[6,13.3],[10,15.7],[15,17],[25,18.2],[40,19.3],[60,20.2],[85,20.8],[115,20.8],[130,20.3],[145,18.8],[155,16.7],[162,14.2],[168,10.6],[172,6.8],[175.4,1.6]]
export const section=fromLevels([
  {z:.4,half:low(3.4,1.6)},{z:1.4,half:low(6.4,1.3)},{z:2.8,half:low(9.7,1.1)},{z:4.5,half:w4},
  {z:7.5,half:half([[189,624],[292,602],[355,591],[398,581],[500,564],[545,555],[590,541.5],[630,527],[692,515],[757,503.5],[800,498],[900,491],[966,487.5],[1050,485.5],[1125,487],[1180,492],[1260,503],[1340,520],[1386,536],[1438,556.5],[1502,593],[1543,624]])},
  {z:10.5,half:half([[210,623],[251,612],[313,594],[372,572],[407,560],[466,539],[500,532],[545,515],[590,503],[630,497],[692,485.5],[757,479],[800,474],[900,466],[966,463.5],[1050,462],[1125,464],[1180,466.5],[1260,474],[1340,488],[1414,514],[1470,546],[1526,583],[1570,624]])},
  {z:13.5,half:half([[192,623],[251,597.6],[313,566.7],[354,544.7],[395,527],[440,508.5],[500,502],[550,491],[600,482],[650,476],[757,466],[850,460],[966,454.5],[1050,453.5],[1125,455],[1180,457],[1260,465],[1340,472],[1385,479],[1446,506.5],[1502,544.7],[1554,586],[1588,625]])},
  {z:16.5,half:half([[184,622],[219,594.7],[251,568],[292,541.8],[325,528.5],[384,505],[440,489],[500,484],[560,474],[650,464],[757,457],[850,452],[966,451],[1050,450.6],[1125,452],[1180,454],[1260,459],[1340,465],[1408,478.5],[1458,495],[1511,527],[1564,574],[1598,622]])},
  {z:19.5,half:half([[178,622],[198,592],[227,547.6],[266,522.6],[310,503.5],[354,491],[413,480.6],[500,474.5],[560,468],[650,459],[757,453],[850,449],[966,448],[1050,447.4],[1125,449],[1180,451.5],[1260,455],[1340,462],[1408,475.6],[1484,497.6],[1537,530],[1585,580],[1609.7,623]])},
  {z:22.5,half:half([[172,622],[181,586],[192,547.6],[207,524],[236,506.5],[251,496],[330,487],[413,479],[500,471.5],[560,466.5],[650,458],[757,452],[850,449.5],[966,449],[1050,448.6],[1125,449.5],[1180,452],[1260,456],[1340,461],[1408,471],[1484,493],[1537,522],[1585,566],[1618,623]])},
  {z:x=>lineAt(gunDeck,x)+2.6,half:waist},{z:x=>lineAt(sparDeck,x)-.4,half:upper.map(([x,h])=>[x,h+.35*(lineAt(waist,x)-h)])},{z:x=>lineAt(sparDeck,x)+4.6,half:upper}])
export const stations=[4,10,18,28,40,54,70,88,106,122,136,146,154,161,167]
export const top=upper.map(([x,h])=>[x,h-.1])

/** Ports by their after edge. */
const every=(from,count,step=90)=>Array.from({length:count},(_,i)=>sx(from+i*step))
export const gunPorts=every(224,15)
export const aftPorts=every(183,8)
export const forePorts=every(1173,4)
export const lines={
  waleLow:side([[90,150],[138,152],[170,170],[200,181],[274,192],[400,206],[500,213],[600,221],[700,226],[800,230],[950,233.5],[1100,233],[1200,230.5],[1300,226.5],[1400,221],[1500,212],[1616,200],[1650,196]]),
  waleHigh:side([[90,130],[215,146],[300,152],[400,164],[480,171],[600,178],[700,185],[850,190],[1000,192],[1100,190.5],[1200,188],[1400,180],[1500,174],[1580,164],[1650,157]]),
  strake:side([[90,84],[250,98],[400,110],[650,122],[850,130],[1000,132],[1100,131],[1250,126],[1400,121],[1550,112],[1650,105]]),
  sheer:side([[90,68],[200,79],[300,87],[400,93],[500,104],[600,109],[700,113],[800,118],[950,120],[1100,119],[1200,117],[1300,113],[1400,108],[1500,103],[1650,95]])}
const edge=side([[80,44],[95,46],[200,55],[300,61],[400,66],[500,72],[650,80],[750,83],[950,85],[1100,86],[1250,82],[1400,77],[1475,74],[1650,64]])
export const beak=sx(1640)
/** Rail of 1812. In 1797 only the quarterdeck had a solid side, netting stood before it, and the forecastle had open timberheads. */
export const railAt=(x,alt)=>alt&&x>sx(850)?lineAt(lines.sheer,x)+.9:lineAt(edge,x)
export const netTop=x=>lineAt(edge,x)
export const stem=round([[1645,43],[1638,100],[1624,170],[1616.7,200],[1603,230],[1586.7,260],[1570,290],[1546.7,318],[1516.7,343],[1483,366.7],[1453,378],[1430,382.5]].map(([x,y])=>[sx(x),sz(y)]),4)
export const post=[[172,382.5],[155,168]].map(([x,y])=>[sx(x),sz(y)])
export const counter=[[155,168],[138,148],[112,119],[105,90],[90,60],[80,47],[77,37]].map(([x,y])=>[sx(x),sz(y)])
export const cutwater=[[1770,38],[1757,93],[1752,112],[1723,143],[1683,177],[1650,207],[1623,240],[1603,270],[1577,315],[1550,350],[1517,380],[1470,398]].map(([x,y])=>[sx(x),sz(y)])

/** Masts and yards of plan 21227: whole lengths in feet, thickness in inches. The lower masts are those of a list for the 44-gun frigates of 1801. */
export const spars={main:spar(105,35),fore:spar(95,32),mizzen:spar(86+4/12,24),mainTop:spar(62+10/12,18.5),foreTop:spar(55,18),mizzenTop:spar(49,13.5),mainGallant:spar(33,11),foreGallant:spar(29,10),mizzenGallant:spar(23.5,8),
  mainYard:spar(94,22),foreYard:spar(84,20),crossjack:spar(70,14),mainTopYard:spar(71.5,16.5),foreTopYard:spar(64,15),mizzenTopYard:spar(47,11),mainGallantYard:spar(47.5,10),foreGallantYard:spar(43.5,9.5),mizzenGallantYard:spar(31.5,7.5),mainRoyalYard:spar(31,7),foreRoyalYard:spar(28.5,6.5),mizzenRoyalYard:spar(19.5,5),
  bowsprit:spar(64,34),jibboom:spar(77,15),spritsailYard:spar(62,13),boom:spar(56,14),gaff:spar(41,10.5)}
const eyes=list=>list.map(sx)
const channels={mizzen:side([[200,89],[270,94],[361,101]]),main:side([[460,106],[600,114],[755,121]]),fore:side([[1110,124],[1250,120],[1440,112]])}
const mast=(name,heel,head,topHead,royal,wide,shrouds,stays,foot)=>{
  const s=k=>spars[name+k],m={x:masts[name],heel,low:spars[name],head,top:s('Top'),topHead,gallant:s('Gallant'),pole:royal+7,wide,shrouds:eyes(shrouds),stays:eyes(stays),eye:.55,channel:()=>channels[name],foot:x=>lineAt(lines.waleHigh,x)+foot,
    yards:[name==='mizzen'?'crossjack':name+'Yard',name+'TopYard',name+'GallantYard',name+'RoyalYard'].map(id=>[id,spars[id]]),sails:[name+'Course',name+'Topsail',name+'GallantSail',name+'RoyalSail']}
  const tree=heel+m.low.feet-head,topTree=tree+m.top.feet-topHead,end=topTree+m.gallant.feet
  return step({...m,hoist:[tree-3,topTree-1.8,end-1.4,end+royal-1.2]})
}
export const rigged={
  mizzen:mast('mizzen',12.9,12.5,10,15.5,6.4,[267,294,313,344,361],[213,226],2),
  main:mast('main',7,18,10,18.5,9.4,[537,565,587,625,654,674,710,741],[472,484,499],-1.6),
  fore:mast('fore',8.6,15.6,9,17,8.6,[1190,1216,1254,1279,1302,1341,1374,1391,1426],[1126,1165],-1.6)}
rigged.mizzen.bare=[0]
rigged.mizzen.show=22
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0])))
  return {deck:sx(1623)-sx(168),breadth:2*widest,mast:rigged.main.truck-lineAt(sparDeck,masts.main)}
}
