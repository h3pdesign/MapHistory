import {round,lineAt} from '../../resolution/plan.js'
import {fromLevels} from '../shape.js'
import {step,steel} from '../rig.js'

/**
 * HMS Victory as measured on the plans in Royal Museums Greenwich, all drawn at 1:48. ZAZ0120: sheer, body and half-breadth.
 * ZAZ0121: inboard works with the table of dimensions. ZAZ0122: inboard profile. ZAZ0123 to ZAZ0127: the decks.
 * The points are pixels of the museum's pictures, 1,280 wide, and become feet here.
 */
/** Side view and half-breadth plan ZAZ0120, inboard profile ZAZ0122. */
const sx=px=>(px-353)/4.3,sz=py=>(314-py)/4.3
export const px=(x,y)=>[(x-133)/5.88,(352-y)/5.88]
const p=list=>round(list.map(([x,y])=>px(x,y)),4)
export const masts={mizzen:px(304.5,0)[0],main:px(611,0)[0],fore:px(1093,0)[0]}
/** Deck plans are tied to the main mast, which stands on all of them. */
const plan=(main,unit=6.36)=>x=>masts.main+(x-main)/unit
export const gunX=plan(565),middleX=plan(582),upperX=plan(592,6.38),orlopX=x=>masts.fore+(x-1090)/6.83

export const recorded={deck:186,breadth:51+10/12,moulded:50.5,hold:21.5,tons:2142}
const half=list=>round(list.map(([x,y])=>[sx(x),(470-y)/4.3]),3)
const h287=half([[370,468],[440,452],[480,440],[520,421],[552,408],[600,396.5],[640,392],[700,387],[800,384],[860,386],[920,390],[960,397],[1000,407],[1040,424],[1060,434],[1080,448],[1100,460],[1118,469]])
const low=(most,power)=>h287.map(([x,h])=>[x,Math.max(.6,most*(h/20)**power)])

export const gunDeck=p([[116,193],[150,196],[300,204],[350,205],[480,208.5],[560,209.5],[700,210.5],[880,209.5],[1000,207],[1060,206],[1150,204],[1222,203]])
export const middleDeck=p([[90,150],[160,153],[230,157],[330,160.5],[480,164.5],[560,165.5],[700,166.5],[880,166.3],[950,165.5],[1000,164],[1100,161.5],[1230,159]])
export const upperDeck=p([[70,103],[80,109],[160,112],[230,115],[300,117],[400,119.5],[480,121],[560,122.5],[700,123.5],[880,123.3],[950,122.5],[1000,121],[1090,119],[1180,118],[1232,115.5]])
export const quarterDeck=p([[56,63],[100,67],[160,70],[230,73],[300,75.5],[360,77],[460,79],[480,80],[560,81.5],[612,83]])
export const forecastle=p([[955,81],[1020,79],[1090,77],[1150,75]])
export const poop=[...quarterDeck.filter(q=>q[0]<36).map(([x,z])=>[x-1.4,z+6.7]),[36.6,lineAt(quarterDeck,36.6)+6.7]]
export const orlop=p([[215,243],[280,245],[380,248],[450,249.5],[580,253],[700,254],[900,253],[1000,251],[1160,247],[1186,246]])
export const floor=p([[150,300],[200,309],[260,317.5],[330,324],[400,329],[480,334.5],[560,337.5],[700,339],[860,339.5],[960,337.5],[1020,334.5],[1080,328],[1120,320],[1160,310],[1180,300]])
/** Outlines of the decks: [x, half breadth], from the deck plans. */
export const outlines={
  orlop:[[60,7.8],[120,21.8],[180,23.9],[240,25.2],[300,26.1],[360,26.7],[420,27.1],[540,27.4],[840,27.5],[900,27.3],[960,26.9],[1020,25.8],[1080,23.6],[1140,19.1],[1180,13.5],[1210,7.5],[1233,.4]].map(([x,h],i)=>[orlopX(x),i?h*.932:13.5]),
  gun:[[46,12.5],[52,14.8],[62,16.2],[120,19.4],[180,21.1],[240,22.5],[300,23.4],[360,24.1],[480,25],[660,25.4],[840,25.2],[900,25],[960,24.7],[1020,24.1],[1080,22.8],[1140,19.8],[1170,16.6],[1200,11.2],[1218,5.5],[1226,.4]].map(([x,h])=>[gunX(x),h]),
  middle:[[24,15.4],[60,16.6],[120,18.5],[180,20],[240,21.2],[300,22],[360,22.5],[480,23.2],[600,23.5],[780,23.6],[900,23.6],[1020,23],[1080,22.1],[1140,19.9],[1200,14.4],[1224,9.5],[1238,4.5],[1243,.4]].map(([x,h])=>[middleX(x),h]),
  upper:[[20,13.3],[60,14.3],[120,15.5],[180,16.5],[240,17.4],[300,18],[360,18.4],[480,18.8],[600,19],[840,18.9],[960,18.6],[1080,18.3],[1140,17.4],[1190,14.8],[1220,11.6],[1246,6.4],[1255,3],[1258,.4]].map(([x,h])=>[upperX(x),h])
}
const lift=(l,by)=>x=>lineAt(l,x)+by
export const section=fromLevels([
  {z:.35,half:low(10.2,3)},{z:1.4,half:low(14.3,2.2)},{z:3.4,half:h287.map(([x,h])=>[x,Math.max(.6,17.6*(h/20)**1.45)])},{z:6.3,half:h287},
  {z:10.2,half:half([[360,468],[400,455],[440,440],[480,418],[520,399],[560,387.5],[620,379.5],[680,375],[740,374],[800,373.5],[860,375],[920,379],[960,382],[1000,389],[1040,403],[1060,416],[1080,431],[1100,447],[1120,463],[1128,468]])},
  {z:14,half:half([[366,467],[380,455],[400,437],[420,427],[460,405],[495,390],[540,380.5],[600,374],[680,368],[740,367],[800,366],[900,367.5],[960,370.5],[1000,377],[1040,386],[1060,393],[1080,403],[1100,415],[1120,430],[1143,462],[1148,468]])},
  {z:17.7,half:half([[366,445],[380,418],[400,407],[460,386],[490,379],[540,372],[740,364.5],[940,367],[1000,370],[1040,376],[1060,382],[1080,390],[1100,401],[1120,418],[1135,435],[1148,460],[1152,468]])},
  {z:[[0,29],[30,27],[70,25.5],[120,25],[160,27],[186,30]],half:half([[340,402],[360,398],[400,390],[460,380],[500,374],[560,368],[640,364],[740,361.5],[800,361],[900,361.5],[940,363],[980,365.5],[1040,370],[1080,381],[1100,391],[1120,407],[1140,435],[1155,467]])},
  {z:lift(middleDeck,1.6),half:outlines.middle},{z:lift(upperDeck,1.6),half:outlines.upper},{z:lift(upperDeck,8.5),half:outlines.upper.map(([x,h])=>[x,h*.965])}])
export const stations=[4,12,22,34,48,64,82,100,118,134,146,156,164,171,176]

/** Ports by their after edge: [sill above the deck] in the batteries. */
const ports=list=>list.map(v=>sx(v-14))
export const lowerPorts=ports([404,451,498,546,593,641,688,745,792,839,886,933,980,1028,1074])
export const middlePorts=ports([427,474,522,569,616,664,711,768,816,862,909,957,1003,1051,1099])
export const upperPorts=ports([402,449,497,545,592,640,685,745,791,838,885,932,979,1026,1080])
export const quarterPorts=ports([380,433,487,533,577,622])

const line=list=>round(list.map(([x,y])=>[sx(x),sz(y)]),4)
export const lines={
  waleLow:line([[350,182],[370,198],[400,201],[480,209],[600,218.5],[700,223],[850,225.5],[960,224],[1060,218],[1150,210],[1190,205]]),
  waleHigh:line([[338,168],[370,181],[400,184],[480,191],[600,199.5],[700,204],[850,206.5],[960,205.5],[1060,200],[1150,192],[1190,188]]),
  middle:line([[330,154],[385,162],[480,172],[600,181],[700,186],[850,188.5],[920,188],[1000,186],[1130,177],[1190,172]]),
  channel:line([[310,121],[362,130],[480,142],[600,152],[700,156],[850,158.5],[960,157],[1125,146],[1190,141]]),
  sheer:line([[300,92],[362,108],[480,121],[600,131],[700,135],[850,137],[960,135.5],[1125,125],[1190,121]])}
/** Upper edge of the side from the profile ZAZ0122, with the hammock rail about a foot above it. */
const edge={poop:[px(48,14),px(200,34),px(300,44),px(347,48)],after:[px(347,56),px(437,62),px(500,68),px(540,73),px(612,76)],waist:[px(612,81),px(947,81)],fore:[px(947,75),px(1060,71),px(1158,66)]}
export function railAt(x){
  if(x<px(347,0)[0])return lineAt(edge.poop,x)
  if(x<px(612,0)[0])return lineAt(edge.after,x)
  if(x<px(950,0)[0])return lineAt(edge.waist,x)
  return lineAt(edge.fore,x)
}
export const beak=px(1160,0)[0]
export const stem=p([[1234,100],[1232,140],[1230,165],[1227,195],[1220,225],[1208,258],[1195,284],[1180,301],[1160,320],[1140,333],[1120,341],[1100,347],[1080,351],[1070,352]])
export const post=[[154.5,352],[129,178]].map(q=>px(...q))
export const counter=[[129,178],[120,165],[104,157],[88,150],[80,125],[72,100],[60,58],[49,15]].map(q=>px(...q))
export const cutwater=[[1237,118],[1238,135],[1235,152],[1227,172],[1200,200],[1180,214],[1160,238],[1130,285],[1110,306],[1096,318],[1080,322]].map(([x,y])=>[sx(x),sz(y)])
/** Masts and yards after the rules printed by David Steel in 1794, from length and breadth of the ship. */
export const spars=steel(recorded.deck,recorded.breadth)
const eyes=list=>list.map(v=>sx(v)-1.6)
const mast=(x,heel,low,head,top,topHead,gallant,yards,sails,shrouds,stays,wide,more)=>step({x,heel,low:spars[low],head,top:spars[top],topHead,gallant:spars[gallant],pole:9,yards:yards.map(y=>[y,spars[y]]),sails,shrouds,stays,wide,eye:.6,...more})
const footAt=(x,o)=>o.alt?lineAt(lines.middle,x)+1:lineAt(lines.channel,x)-1.5
export const rigged={
  mizzen:mast(masts.mizzen,lineAt(orlop,masts.mizzen)-.2,'mizzen',12,'mizzenTop',6,'mizzenGallant',['crossjack','mizzenTopYard','mizzenGallantYard'],['','mizzenTopsail','mizzenGallantSail'],eyes([419,428,437,446,455,464]),eyes([410,473]),7,{bare:[0],show:26,channel:()=>49.6,foot:x=>lineAt(lines.sheer,x)-1}),
  main:mast(masts.main,px(0,337)[1],'main',18.5,'mainTop',8.5,'mainGallant',['mainYard','mainTopYard','mainGallantYard'],['mainCourse','mainTopsail','mainGallantSail'],eyes([604,614,624,634,644,654,664,674,684,693]),eyes([568,580,592]),11.5,{show:40,channel:o=>o.alt?40.2:44.6,foot:footAt}),
  fore:mast(masts.fore,px(0,322)[1],'fore',16.5,'foreTop',8,'foreGallant',['foreYard','foreTopYard','foreGallantYard'],['foreCourse','foreTopsail','foreGallantSail'],eyes([972,982,992,1002,1012,1022,1032,1042,1052]),eyes([937,949,960]),10.5,{show:40,channel:o=>o.alt?40.6:45,foot:footAt})}
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0])))
  return {deck:px(1227,0)[0]-px(133,0)[0],breadth:2*widest,plan:2*Math.max(...outlines.gun.map(q=>q[1])),hold:lineAt(gunDeck,95)-lineAt(floor,95)}
}
