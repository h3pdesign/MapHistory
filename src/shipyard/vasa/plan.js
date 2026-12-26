import {round,lineAt} from '../../resolution/plan.js'
import {fromFrames} from '../shape.js'
import {spar,step} from '../rig.js'

/**
 * The Vasa as measured on the drawings made of the raised ship, in Swedish feet of 0.2969 m.
 * Lengthwise section and plans of the hold by Jörgen Wallin, cross-section at the greatest breadth by E. Hofmann, 1962, twelve
 * sections of the hold. Masts, yards and sails after the rigging drawing of Sam Svensson, ports partly after the measured frames.
 * x runs forward from the after face of the sternpost at its head, z up from the top of the keel amidships. The keel slopes a little.
 */
export const SWEDISH=.2969
/** Places on the section: 26 points to the metre along the ship by the marks on its base line, 27.2 in height by the deck heights of the cross-section. */
export const sx=x=>(x-120)/7.72,sz=y=>(563-y)/8.076
const L=list=>round(list.map(([x,y])=>[sx(x),sz(y)]),3),at=([x,y])=>[sx(x),sz(y)]
export const WATER=14.6
export const recorded={length:47.7,breadth:11.7,stern:19.3,mast:52.4}

export const orlop=L([[170,424],[240,432],[300,441],[400,455],[470,460],[550,467],[640,473],[700,478],[800,480],[900,480],[1000,477],[1100,471],[1160,467],[1262,461]])
export const gunDeck=[...L([[142,361],[160,366],[230,379],[300,388],[349,394]]),...L([[349.4,402],[400,408],[470,415],[550,422],[590,427],[700,432],[780,435],[850,436],[950,436],[1050,433],[1150,428],[1250,421],[1312,416]])]
export const upperDeck=L([[100,315],[150,321],[200,326],[250,333],[300,338],[340,343],[400,350],[470,356],[550,365],[600,369],[650,372],[750,378],[850,380],[950,379],[1050,376],[1150,371],[1250,365],[1330,360]])
export const weatherDeck=L([[398,297],[470,301],[550,308],[650,314],[750,317.5],[850,319],[950,319],[1050,317],[1150,313],[1293,311]])
export const helmRoof=L([[338,247],[400,250.5]])
export const upperCabin=L([[70,250],[150,259],[250,272],[336,278]])
export const quarterDeck=L([[53,198],[100,206],[155,212],[230,219],[336,228]])
export const poop=L([[46,158],[100,167],[148,176]])
export const floor=L([[222,512],[270,522],[320,521],[500,520],[700,521],[780,524],[850,522],[950,518],[1100,512],[1200,507]])
export const keelson=L([[232,524],[280,540],[330,546],[700,541],[850,538],[1000,533],[1150,526],[1215,508]])
/** Upper face of the keel. */
const keelTop=L([[175,576],[270,572],[550,567],[750,562],[1000,555],[1157,552]])
export const sink=x=>x<4||x>134.5?null:lineAt(keelTop,x)
export const keelShape=[...keelTop,at([1170,560]),at([1157,566]),at([750,576]),at([157,590])]
export const stem=L([[1357,345],[1355,365],[1347,385],[1335,420],[1318,455],[1300,482],[1280,500],[1255,520],[1225,538],[1195,550],[1170,560],[1157,566]])
export const post=[at([157,590]),at([127,335])]
export const deadwood=[...post,at([152,345]),at([157,400]),at([165,455]),at([180,500]),at([202,522]),at([232,550]),at([272,569]),at([178,576])]
/** Outline of the stern from the head of the rudder to the taffrail. */
export const counter=[...round([[118,332],[98,320],[80,306],[70,288]].map(at),4),...round([[67,280],[63,250]].map(at),2),...round([[70,240],[57,224],[50,205]].map(at),4),...[[45,165],[39,112],[29,58]].map(at)]
const edge=[[193,L([[40,118],[100,136],[192,163]])],[333,L([[193,170],[250,185],[332,202]])],[509,L([[334,214],[420,229],[508,243]])],[697,L([[510,255],[600,265],[696,274]])],[1016,L([[698,286],[760,289],[880,291],[1015,288]])],[9999,L([[1017,280],[1100,277],[1200,271],[1290,264]])]]
export const railLine=edge.flatMap(e=>e[1])
/** The rail goes down in steps toward the waist, as on the section. */
export const railAt=x=>lineAt(edge.find(([to])=>x<sx(to))[1],x)
export const beak=sx(1293)

/** Rise of the wales toward the ends, from the seams on the side view. */
export const rise=x=>lineAt([[0,6.5],[3,6.3],[14.3,5.1],[25.8,3.6],[33,2.5],[48.8,1.7],[62.4,1],[80,.15],[103.6,0],[119,.2],[140,.95],[150,1.4],[160,1.9]],x)
export const sheer=L([[50,243],[200,266],[335,283],[400,292],[550,305],[750,316],[950,317],[1150,311],[1293,306]])

/**
 * Half sections. The one at 72 feet is the cross-section of 1962, those from 81 forward are the sections of the hold with the upper
 * works added in the proportion of 1962. Aft the breadth is read from the plan of the hold, the rest is fitted to the stern.
 */
const mid=[[.9,-.5],[1.9,-.2],[3.5,-.1],[8.6,.2],[12.2,.5],[13.7,.75],[15.2,1.5],[16.3,2.6],[17.2,4.2],[17.9,6],[18.4,7.8],[18.9,10],[19.1,12.2],[19.2,14.4],[19,16.2],[18.7,18.4],[18.1,20.8],[17.3,23.2],[16.4,25.2],[15.5,27.3],[14.8,29.2],[14.3,30.8],[13.9,32],[13.3,36]]
const top=mid.slice(14)
export const frames=[
  {x:3,points:[[.9,4],[3,7],[6,10.5],[8.4,14],[9.7,17],[10.5,21],[10.8,25],[10.5,29],[9.8,34],[8.8,40],[7.9,46],[7.2,52],[6.8,56]]},
  {x:12,points:[[.9,1],[2.4,3.6],[6,7.5],[9.6,11.5],[11.6,15],[12.4,18.5],[12.6,23],[12,29],[11,35],[9.8,41],[8.8,47],[8.2,53]]},
  {x:25,points:[[.9,-1.2],[3,1],[7.8,3.6],[11.8,7],[13.7,10.8],[14.5,14.8],[14.9,18.5],[14.7,22.5],[14,27],[12.8,33],[11.5,39],[10.7,46]]},
  {x:40,points:[[.9,-.8],[5,.6],[10.5,2],[14,4.2],[15.8,7.5],[16.6,12],[16.9,16],[16.6,20.5],[15.7,25],[14.3,30],[12.8,36],[12.2,41]]},
  {x:55,points:[[.9,-.6],[5.5,.1],[11.3,.8],[14.4,2.4],[16.4,6],[17.7,11],[18.1,15],[17.8,19],[16.9,23],[15.4,28],[14,33],[13.4,37]]},
  {x:72,points:mid},
  {x:81,points:[[1,.2],[7.4,1.1],[13.7,2.4],[16.6,5.4],[18.4,9.6],[19.1,14.4],...top]},
  {x:102.8,points:[[.9,.7],[7,1.6],[13.3,2.9],[16.8,6],[18.6,10.6],[19.1,15],...top]},
  {x:113.6,points:[[.8,1],[2.4,1.4],[8.2,2.4],[13.9,3.7],[16.6,6.2],[18.5,10.8],[19,15.6],...top.slice(1)]},
  {x:124.4,points:[[.9,1.3],[2.8,2],[8.5,3.8],[14.3,6.3],[16.9,9.8],[18.2,13.2],[18.5,17],[18,21],[17.1,24],[15.9,27.5],[14.8,31],[13.8,36]]},
  {x:129.8,points:[[.9,1.8],[3.9,3.6],[9.7,5.4],[14.3,7.5],[16.3,10.9],[17.5,13.8],[17.9,17.5],[17.4,21.4],[16.5,25],[15.4,28.5],[14.4,32],[13.5,36.6]]},
  {x:135.2,points:[[.8,2.2],[2.4,4.4],[7,6.1],[11.6,8.1],[14.8,10.9],[16.5,14.4],[17.1,18.4],[16.7,22],[15.8,26],[14.8,30],[13.9,33.5],[13.2,37]]},
  {x:140.5,points:[[.8,2.9],[4.1,5],[9.3,6.7],[12.6,8.1],[14.8,10.9],[16,13.8],[16.4,18],[16,22],[15.2,26],[14.2,30],[13.4,34],[12.8,37.4]]},
  {x:145,points:[[.8,5],[4,7],[8.5,9.5],[11.7,12.5],[13.4,16],[14,19.5],[13.8,24],[12.9,29],[11.9,34],[11.4,38]]},
  {x:150.2,points:[[.8,8.5],[2.6,10.5],[4.9,12.6],[8,15.5],[10.4,19],[11.2,23],[11.2,28],[10.6,34],[10.2,38]]},
  {x:155,points:[[.8,14],[3.4,17],[6.3,20],[7.8,24],[8.2,27],[8,31]]},
  {x:159.4,points:[[.7,22],[1.6,24],[2.2,26],[2.2,28]]}].map(f=>({...f,points:round(f.points,4)}))
export const section=fromFrames(frames)
export const stations=[7,14,22,30,40,50,61,72,83,94,105,115,124.4,132,140.5,147]
/** Outline of the hold on the plan by Jörgen Wallin: half-breadth outside the planks. */
export const holdOutline=[[107,388],[120,383],[200,367],[300,349],[400,336],[500,329],[600,325],[700,322],[900,322],[1000,323],[1050,325],[1120,333],[1150,341],[1180,353],[1210,374],[1230,396],[1250,430],[1257,455]].map(([x,y])=>[2+(x-97)/7.78,(465-y)/7.78])

/** Twelve ports on each deck. The foremost and their distances stand on the sheet of the measured frames, the rest are spaced as on the side view. */
export const lowerPorts=[17.9,28.4,38.9,49.4,59.9,70.4,80.9,91.4,102,112.4,126,139.4]
export const upperPorts=[29.6,38.6,48.8,59,69.4,79.9,90.4,100.9,111.4,122.4,133.4,144]
/** Round openings in the bulwark, as on the section. */
export const rounds=[469,532,611,690,1051,1134,1216].map(sx)

export const masts={mizzen:sx(315),main:sx(680),fore:sx(1203)}
/** Lengths read on the rigging drawing, 22.4 points to the foot, with the lower masts down to their steps on the section. */
export const spars={
  main:spar(96.5,37),mainTop:spar(52.8,18),mainGallant:spar(25.5,9),fore:spar(81.6,28),foreTop:spar(43.1,15),foreGallant:spar(21.3,8),mizzen:spar(64.2,21),mizzenTop:spar(27.2,10),bowsprit:spar(81.4,26),
  mainYard:spar(81.4,22),mainTopYard:spar(40.8,12),mainGallantYard:spar(19.2,7),foreYard:spar(67.5,19),foreTopYard:spar(35,11),foreGallantYard:spar(16.7,6.5),crossjack:spar(38.6,10),mizzenTopYard:spar(19,7),lateenYard:spar(80.9,16),spritsailYard:spar(34.4,11)}
const along=(z,k)=>Array.from({length:41},(_,i)=>[i*4,z+rise(i*4)*k])
const eyes=(m,list)=>list.map(v=>masts[m]+v),mast=m=>step({eye:.5,foot:x=>20.6+rise(x),...m})
export const rigged={
  mizzen:mast({x:masts.mizzen,heel:sz(338),low:spars.mizzen,head:4.5,top:spars.mizzenTop,topHead:2.2,pole:16,wide:5,yards:[['crossjack',spars.crossjack],['mizzenTopYard',spars.mizzenTopYard]],sails:['','mizzenTopsail'],bare:[0],hoist:[82.2,110.4],shrouds:eyes('mizzen',[-9,-6,-3.4,-.7,2.2]),show:16,channel:()=>38,foot:()=>34}),
  main:mast({x:masts.main,heel:2.7,low:spars.main,head:8.5,top:spars.mainTop,topHead:5.5,gallant:spars.mainGallant,pole:11.5,wide:6.9,yards:[['mainYard',spars.mainYard],['mainTopYard',spars.mainTopYard],['mainGallantYard',spars.mainGallantYard]],sails:['mainCourse','mainTopsail','mainGallantSail'],hoist:[81.9,133.1,158.6],shrouds:eyes('main',[-26.4,-23.1,-20.1,-16.5,-13,-8.1,-5.2,-1.9,1]),show:34,channel:()=>along(24.6,.8)}),
  fore:mast({x:masts.fore,heel:7.8,low:spars.fore,head:7.3,top:spars.foreTop,topHead:3.8,gallant:spars.foreGallant,pole:14,wide:6.1,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard],['foreGallantYard',spars.foreGallantYard]],sails:['foreCourse','foreTopsail','foreGallantSail'],hoist:[74.9,117.9,139.5],shrouds:eyes('fore',[-22.5,-20.7,-18.5,-14.6,-11.4,-8.2,-6.2,-3.2,-1]),show:30,channel:()=>along(24.4,.6)})}
/** The lower masts as they stand in the museum. */
export const inMuseum=Object.fromEntries(Object.entries(rigged).map(([k,m])=>[k,step({...m,top:null,gallant:null,topHead:0,pole:.4,yards:null,hoist:[],stays:[]})]))
export function check(){
  const widest=2*Math.max(...section(76).map(q=>q[0]))
  return {length:(stem[0][0]-post[1][0])*SWEDISH,breadth:(widest+.9)*SWEDISH,stern:(sz(73)-sz(589))*SWEDISH,mast:(rigged.main.truck-sz(576))*SWEDISH}
}
