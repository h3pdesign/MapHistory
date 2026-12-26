import {round,lineAt} from '../../resolution/plan.js'
import {fromLevels} from '../shape.js'
import {spar,step} from '../rig.js'

/**
 * The Danish ship of the line Dannebroge as measured on the drawings in Rigsarkivet, in Danish feet of 0.31385 m.
 * A1170f: lines. A1170a: section and lower deck. A1170c: hold and orlop with the names of the rooms. A1170d: sails and spars.
 * B70: ornaments. The points are pixels of the published pictures and become feet here. All five are tied to the three masts.
 */
export const DANISH=.31385
/** Lines, half-breadths, section, deck plan, hold and orlop, ornaments. */
const lx=x=>(x-73)/5.47,lz=y=>(269-y)/5.47,px=x=>(x-99)/6.66,pz=y=>(332-y)/6.66,hx=x=>70.1+(x-571)/7.7
const L=list=>round(list.map(([x,y])=>[lx(x),lz(y)]),4),P=list=>round(list.map(([x,y])=>[px(x),pz(y)]),4),H=list=>round(list.map(([x,y])=>[lx(x),(y-276)/5.47]),3),U=list=>round(list.map(([x,h])=>[lx(x),h]),3)
/** Side view and front view on the sheet of ornaments. */
export const ornament=(x,y)=>[12.4+(x-742)/12.2,25.2+(435-y)/12.2],bowSheet=(x,y)=>[150.6+(x-963)/12.2,39.3-(y-258)/12.2]
export const masts={mizzen:26,main:70.1,fore:139.5}
export const recorded={deck:158,breadth:42,mast:100,yard:90}

export const gunDeck=P([[99,174],[160,178],[220,181],[260,183.5],[300,187.5],[360,190],[400,191.5],[480,194],[560,196],[640,198],[720,198],[780,198],[820,197],[880,196],[960,191.5],[1000,190],[1060,187],[1130,182],[1150,181]])
export const upperDeck=P([[80,122],[110,126],[160,130],[220,134],[260,137],[320,140],[360,142],[440,146],[500,148],[600,149.5],[700,150],[820,150],[900,148],[980,145],[1060,141],[1100,138],[1150,135]])
export const quarterDeck=P([[60,75],[120,82],[200,88],[260,92],[320,96],[360,98],[440,101],[540,104],[605,104.5]])
export const poop=P([[45,23],[120,34],[200,43],[260,49],[318,55]])
export const forecastle=P([[868,105],[940,103],[1010,100],[1060,97],[1100,93]])
export const orlop=P([[140,231],[200,235],[260,239],[320,240],[440,240],[520,242],[600,243],[760,243],[860,242],[920,239.5],[1000,237],[1060,233],[1100,231.5]])
export const floor=P([[135,254],[180,267],[260,287],[320,302],[360,310],[440,318],[500,323],[700,324],[860,323],[920,320],[1000,311],[1040,304],[1080,289],[1100,274]])
export const outlines={
  gun:[[99,12],[120,12.8],[160,14.6],[200,16.4],[220,17.1],[260,18.5],[320,19.5],[400,20.6],[480,20.9],[600,21.2],[860,21.2],[940,20.6],[1000,19.2],[1040,17],[1080,13.2],[1100,10.8],[1120,7.4],[1134,4],[1146,.4]].map(([x,h])=>[px(x),h]),
  orlop:[[59,.6],[80,3.5],[100,6.2],[130,10.4],[155,12.6],[180,14],[210,15.2],[264,16.5],[320,17.5],[374,18.3],[430,18.9],[483,19.2],[540,19.5],[800,19.5],[860,19.35],[920,18.9],[975,18.2],[1030,17],[1083,14.9],[1110,13.4],[1139,11.2],[1165,8.6],[1193,5.5],[1210,2.2],[1218,.4]].map(([x,h])=>[hx(x),h])}
/** Half-breadths of the waterlines and of the upper works, from the half-breadth plan and the frames. */
const water={
  w1:H([[79,277],[128,277.5],[200,281],[240,285],[280,291],[320,302],[360,316],[400,329],[440,337],[480,340.5],[560,341],[600,338],[640,333],[680,325],[720,312],[740,303],[760,297],[780,291],[800,287],[820,284],[840,280],[860,278]]),
  w2:H([[79,277],[128,279],[160,281],[200,291],[220,296],[240,304],[260,312],[280,321],[300,329],[320,336],[340,341],[360,346],[400,352.5],[440,357],[480,359],[580,359],[640,355],[680,349],[720,341],[740,335],[760,327],[780,319],[800,309],[820,300],[840,292],[860,286],[880,280],[900,277]]),
  w3:H([[79,277],[120,279],[140,283],[160,290],[180,299],[200,310],[220,321],[240,331],[260,339],[280,346],[300,352],[320,357],[360,364],[400,368],[440,371],[500,373],[560,372],[620,370],[660,367],[700,363],[740,356],[780,342],[800,332],[820,321],[840,310],[860,299],[880,289],[900,281],[915,277]]),
  w4:H([[79,277],[100,279],[120,288],[140,299],[160,312],[180,327],[200,340],[220,349],[240,356],[280,366],[320,373],[360,377],[400,380],[500,383],[580,383],[640,380],[680,379],[720,375],[760,368],[800,355],[820,344],[840,331],[860,317],[880,301],[900,286],[920,278]]),
  w5:H([[79,278],[90,279],[110,291],[120,305],[130,319],[140,332],[160,349],[180,358],[200,363],[240,372],[280,379],[320,383],[360,386],[400,388],[500,389],[640,388],[700,386],[740,382],[780,374],[800,370],[820,361],[840,350],[860,336],[880,317],[900,298],[920,281]]),
  w6:H([[79,279],[95,290],[100,300],[108,320],[115,335],[120,343],[130,350],[140,357],[160,363],[180,369],[200,373],[240,381],[280,385],[320,388],[400,390],[600,390],[700,388],[740,385],[780,380],[800,376],[820,369],[840,360],[860,352],[880,337],[900,316],[920,292],[928,280]]),
  wide:H([[79,344],[100,350],[120,358],[140,363],[180,371],[200,375],[240,381],[280,385.5],[320,388],[400,390.5],[600,391],[700,390],[740,388],[780,382],[800,379],[820,374],[840,367],[860,358],[880,345],[900,323],[920,296],[931,278]]),
  ports:U([[73,12.4],[128,13.4],[167,15.2],[205,17],[244,18],[282,18.8],[320,19.4],[400,19.7],[600,19.7],[740,19.3],[781,18.6],[820,17],[859,14.8],[897,9.6],[915,6],[933,.6]]),
  upper:U([[73,12],[128,12.6],[167,13.8],[205,14.8],[244,15.8],[282,16.5],[320,17],[400,17.4],[600,17.5],[740,17.3],[781,16.7],[820,15.8],[859,14.4],[897,10.3],[915,6.6],[933,1]]),
  sheer:U([[43,11.3],[128,12],[167,13],[205,13.9],[244,14.9],[282,15.5],[320,16],[400,16.5],[600,16.7],[740,16.6],[781,16.2],[820,15.3],[859,13.9],[897,11.3]]),
  top:U([[26,9.6],[128,10.9],[167,12],[205,13],[244,14.2],[320,15.3],[360,16],[500,16.2],[781,15.9],[859,13.8],[897,12.4]])}
export const section=fromLevels([{z:.35,half:water.w1.map(([x,h])=>[x,Math.max(.6,h*.42)])},{z:2.9,half:water.w1},{z:6,half:water.w2},{z:9,half:water.w3},{z:11.9,half:water.w4},{z:15,half:water.w5},{z:17.8,half:water.w6},{z:x=>21.3+Math.max(0,30-x)*.1,half:water.wide},{z:26.2,half:water.ports},{z:31,half:water.upper},{z:35,half:water.sheer},{z:44,half:water.top}],{keel:.65})
export const stations=[10,17,24,31,45,59,73,87,101,115,122.5,129.6,136.6,143.7,150.6]

const ports=list=>list.map(lx)
export const lowerPorts=ports([141,203,266,327,389,450,513,575,635,697,762,823])
export const upperPorts=ports([173,236,298,360,421,484,544,607,667,730,791,854])
export const quarterPorts=ports([164,221,277,332])
export const lines={
  waleLow:L([[60,142],[80,140],[120,147],[200,156],[300,162],[440,166],[560,166],[700,165],[820,160],[930,146],[940,145]]),
  waleHigh:L([[60,124],[80,126],[120,133],[200,140],[300,146],[440,149.5],[560,150],[700,148],[820,141],[930,132],[940,131]]),
  channel:L([[40,92],[60,95],[120,102.5],[200,109],[300,114],[440,117],[560,118],[700,116],[820,109],[930,98],[940,97]]),
  sheer:L([[30,43],[120,55],[200,63],[320,74],[480,80.5],[720,79.5],[780,76],[897,68],[940,64]])}
const edge={poop:L([[24,10],[120,22.5],[200,32],[242,37.5]]),after:L([[250,45],[300,50],[362,54.5]]),low:L([[371,62],[420,64],[478,67]]),waist:L([[480,79.5],[600,80],[712,79.5]]),fore:L([[714,65],[800,60],[897,54]])}
export function railAt(x){
  for(const [to,k] of [[246,'poop'],[366,'after'],[479,'low'],[713,'waist']])if(x<lx(to))return lineAt(edge[k],x)
  return lineAt(edge.fore,x)
}
export const beak=lx(897)
export const stem=L([[937,92],[937,140],[935,170],[930,195],[921,215],[908,232],[893,248],[875,260],[855,267],[846,269]])
export const post=[[79,269],[73,118]].map(([x,y])=>[lx(x),lz(y)])
export const counter=[[73,118],[64,105],[54,92],[43,72],[38,56],[32,35],[25,10]].map(([x,y])=>[lx(x),lz(y)])
export const cutwater=L([[1000,75],[1003,97],[1008,99],[1008,115],[1004,128],[990,143],[960,172],[935,202],[915,238],[890,264],[862,274]])
/** Lengths and thicknesses as written on the sheet of 27 June 1772. */
export const spars={main:spar(100,32.5),fore:spar(92.5,30),mizzen:spar(72,21.5),bowsprit:spar(62.75,31.5),mainTop:spar(60,18.5),foreTop:spar(56+8/12,17.5),mizzenTop:spar(45.5,13),mainGallant:spar(36,9.5),foreGallant:spar(34,9),jibboom:spar(49,13.5),
  mainYard:spar(90,22),foreYard:spar(81,20),mizzenYard:spar(80,13.5),mainTopYard:spar(67.5,14.5),foreTopYard:spar(60.75,13.5),spritsailYard:spar(55.25,13.5),crossjack:spar(55.25,11),mizzenTopYard:spar(41.5,8.5),mainGallantYard:spar(45,9),foreGallantYard:spar(40.5,8)}
const less=(s,by)=>spar(s.feet-by,s.thick),chain=x=>x<lx(300)?lineAt(lines.sheer,x)-1.8:lineAt(lines.channel,x)-1
const mast=m=>step({eye:.55,foot:chain,...m})
const eyes=list=>list.map(lx)
export const rigged={
  mizzen:mast({x:masts.mizzen,heel:23.6,low:spars.mizzen,head:8,top:spars.mizzenTop,topHead:4.5,pole:21,wide:6,yards:[['crossjack',spars.crossjack],['mizzenTopYard',spars.mizzenTopYard]],sails:['','mizzenTopsail'],bare:[0],hoist:[81.1,124.3],shrouds:eyes([145,161,181,194]),stays:eyes([206]),show:14,channel:()=>lines.sheer.map(([x,z])=>[x,z+.6])}),
  main:mast({x:masts.main,heel:2.7,low:spars.main,head:11,top:spars.mainTop,topHead:6,gallant:less(spars.mainGallant,9),pole:9,wide:9.4,yards:[['mainYard',spars.mainYard],['mainTopYard',spars.mainTopYard],['mainGallantYard',spars.mainGallantYard]],sails:['mainCourse','mainTopsail','mainGallantSail'],hoist:[81.5,139.7,169],shrouds:eyes([320,341,359,378,397,409,420]),stays:eyes([436,442]),show:34,channel:()=>lines.sheer.map(([x,z])=>[x,z-.9])}),
  fore:mast({x:masts.fore,heel:6.5,low:spars.fore,head:10.2,top:spars.foreTop,topHead:5.7,gallant:less(spars.foreGallant,8.5),pole:8.5,wide:8.7,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard],['foreGallantYard',spars.foreGallantYard]],sails:['foreCourse','foreTopsail','foreGallantSail'],hoist:[79.9,133.8,162.5],shrouds:eyes([715,731,751,770,791,806,816]),stays:eyes([826]),show:32,channel:()=>lines.sheer.map(([x,z])=>[x,z-1])})}
/** Lower masts only, as a blockship in 1801. */
export const cutDown=Object.fromEntries(Object.entries(rigged).map(([k,m])=>[k,step({...m,top:null,gallant:null,topHead:0,pole:2,yards:null,hoist:[],stays:[]})]))
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0])))
  return {deck:stem[0][0]-post.at(-1)[0],breadth:2*widest,plan:2*Math.max(...outlines.gun.map(q=>q[1])),mast:(806-392)/4.03-(lineAt(floor,masts.main)+1.1)}
}
