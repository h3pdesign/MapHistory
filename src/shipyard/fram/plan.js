import {round,lineAt} from '../../resolution/plan.js'
import {spar,step} from '../rig.js'

/**
 * Nansen's Fram as measured on the three plates that her builder Colin Archer published in 1900, in feet.
 * Plate I: lines, 14.17 points to the foot. Plate II: lengthwise section, deck plan and two cross-sections. Plate III: rig, 10.06 points to the foot.
 * x runs forward from the stern at the rail, z up from the bottom planking at the foot of the stem. The keel lies 1.3 feet deeper aft.
 */
const fx=x=>(x-189)/14.17,ox=x=>(x+1016)/14.17
/** Places on plate II: section and plan. */
export const sx=x=>(x-40)/19.16,sz=y=>(881-y)/19.16,dx=x=>(x-57)/18.9
/** Places on plate III. */
export const rx=x=>(x-136)/10.06,rz=y=>13.6+(1148-y)/10.06
const A=(list,mid)=>round(list.map(([x,y])=>[fx(x),(mid(x)-y)/14.17]),3),axis=x=>506+(x-190)*.006
/** The last inch of plate I runs into the fold of the book; near midships, 66 feet from the stern, the breadth is read from plate II. */
const both=(aft,fore,mid)=>round([...aft.slice(0,-1).map(([x,y])=>[fx(x),Math.max(.6,(axis(x)-y)/14.17)]),[66,mid],...fore.map(([x,y])=>[ox(x),Math.max(.6,(490-y)/14.17)])],3)
export const recorded={length:128,water:119,breadth:36,nest:100}

/** Half-breadths of the five waterlines and of the edge of the deck. */
export const water={
  w1:both([[250,498],[300,446],[366,388],[477,330],[587,300],[697,281],[809,268],[921,262],[1000,258]],[[105,239],[218,253],[330,277],[442,308],[552,365],[662,440],[706,482]],17.95),
  w2:both([[310,485],[366,440],[477,368],[587,330],[697,303],[809,286],[921,278],[1000,274]],[[105,259],[218,275],[330,299],[442,340],[552,395],[662,470],[676,482]],16.8),
  w3:both([[340,484],[366,482],[477,415],[587,370],[697,338],[809,320],[921,311],[1000,304]],[[105,291],[218,307],[330,332],[442,371],[552,430],[640,482]],14.5),
  w4:both([[422,484],[477,455],[587,418],[697,388],[809,367],[921,353],[1000,344]],[[105,328],[218,352],[330,377],[442,421],[552,465],[607,482]],11.8),
  w5:both([[430,492],[477,485],[587,470],[697,452],[809,435],[921,422],[1000,411]],[[105,404],[218,423],[330,448],[442,468],[552,480]],6.9),
  deck:both([[200,502],[257,440],[366,364],[477,318],[587,291],[697,276],[809,266],[921,260],[1000,257]],[[105,237],[218,245],[330,261],[442,286],[552,326],[662,389],[775,482]],18),
  rail:both([[190,500],[257,437],[366,360],[477,317],[587,291],[697,276],[809,266],[921,260],[1000,257]],[[105,237],[218,245],[330,261],[442,284],[552,322],[662,383],[785,481]],18)}
/** Upper edge of the planking at the main deck, rail of the main deck, rail of the poop. */
export const sheer=round([[.7,19.8],[12.5,18.6],[20.3,17.9],[31.6,17.4],[50,17],[67,17.1],[78,17.7],[95,18.9],[103,19.9],[110.6,21],[118.4,22],[126,23.2]],3)
export const bulwark=round([[0,23.4],[7.8,22.7],[18.4,21.8],[31.6,21.1],[50,21],[67.7,21.2],[77,21.9],[85,22.3],[93.9,22.9],[101.8,23.8],[109.6,24.8],[117.3,26],[127.9,27.6]],3)
export const poopRail=round([[0,27],[7.8,26.4],[18.4,25.4],[31.6,24.6],[43.7,24.2],[62.8,24]],3)
export const railAt=x=>x<62.8?lineAt(poopRail,x):lineAt(bulwark,x)
export const sink=x=>x<17.2||x>112.7?null:-1.3*(112.7-x)/95.5
export const stem=round([[127.9,27.6],[126.8,22.6],[124.3,17],[122.2,13.5],[117.6,7.5],[112.7,0]],4)
/** Under the counter from the sternpost to the rail. */
export const stern=[[17.2,-1.3],[16.4,3.8],[15.5,4.8],[12.5,7.4],[9.6,9.4],[7.1,11.1],[6,11.3],[4.8,12.7],[2.5,16.1],[.7,19.8],[0,23.4],[0,27]]
export const post=[[17.2,-1.3],[15.5,4.8]]
const under=x=>x<17.2?lineAt([...stern].slice(0,10).sort((a,b)=>a[0]-b[0]),x):x>112.7?lineAt([...stem].reverse(),x):sink(x)
/** Half section at any place. The bottom starts at the keel, under the stern or at the stem. */
export function section(x){
  const low=under(x),narrow=x<17.2?1.25:.6,points=[[narrow,low]]
  for(const [z,l] of [[.56,water.w5],[3.84,water.w4],[7.12,water.w3],[10.4,water.w2],[13.68,water.w1],[lineAt(sheer,x),water.deck],[lineAt(bulwark,x),water.rail],...(x<62.8?[[lineAt(poopRail,x)+.05,water.rail]]:[])])
    if(z>low+.25)points.push([Math.max(narrow,lineAt(l,x)),z])
  return round(points,5)
}
export const stations=[4.8,12.5,20.3,28.1,35.9,43.8,51.7,59.5,67.3,79.1,87.1,95,102.9,110.6,118.4]
export const floor=[[17.2,2.4],[20,1.7],[40,1.7],[60,1.9],[90,2.2],[104,2.7],[110,4.4],[114,7.4],[118,11]]
export const keelson=[[18,2.8],[50.8,2.9],[51,4],[97,4.6],[107,4.9],[112,7.6],[116,11]]
export const cabinDeck=[[15,13.5],[50.6,13.3]],lowerDeck=round([[51.2,9.3],[66,9.5],[92,10.1],[100,10.4],[110,11.4],[116,12.1]],3)
export const mainDeck=round([[50.2,17],[66.7,17],[78.4,17.7],[97,18.8],[105,20],[122,22.7]],3)
export const poopDeck=round([[.4,23.4],[10,22.5],[20,21.8],[32,21.3],[45,21.2],[62.8,21.3]],3)
export const forecastle=[[109.4,24.8],[126,27.3]]
/** Beams with a stanchion under each of them, as on plate II. */
export const beams=[157,232,332,418,527,637,725,809,893,985].map(x=>sx(x+900)).concat(sx(1992))
export const masts={mizzen:32.4,main:59.5,fore:94}
export const spars={
  main:spar(78,22),mainTop:spar(50.7,13),mizzen:spar(86.1,18),fore:spar(98.3,20),bowsprit:spar(45.5,17),foreYard:spar(44.7,10),foreTopYard:spar(34.2,8),
  mizzenGaff:spar(27,7),mainGaff:spar(27.5,8),foreGaff:spar(28,8),mizzenBoom:spar(33.6,9),mainBoom:spar(25.6,8),foreBoom:spar(32.4,9)}
export const rigged={
  mizzen:step({x:masts.mizzen,heel:13.3,low:spars.mizzen,head:30.5,pole:0,show:4}),
  main:step({x:masts.main,heel:4.3,low:spars.main,head:9.3,top:spars.mainTop,topHead:15.8,pole:0,wide:2,noTop:true,show:14}),
  fore:step({x:masts.fore,heel:4.7,low:spars.fore,head:34.4,pole:0,show:16,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard]],sails:['foreCourse','foreTopsail'],hoist:[45.2,59.1],clear:5.6,wide:2})}
/** Gaff, boom and the corners of the fore-and-aft sails on plate III. */
export const boomSails={
  mizzen:{throat:[31.6,58.1],peak:[12.3,77.5],boom:[[31.6,32.7],[-2,38]],clew:[.6,39],tack:[31.6,34],topsail:[[31,95.7],[14.5,78],[30.4,57.6]]},
  main:{throat:[58.6,62.6],peak:[39.7,82.3],boom:[[58.4,31.8],[33,35.7]],clew:[34.2,37],tack:[58.4,33.2],topsail:[[59.4,107.8],[41.6,82.3],[58,61.9]]},
  fore:{throat:[93,57.6],peak:[73,79],boom:[[93,32.4],[61.2,38]],clew:[62.8,39.4],tack:[93,34]}}
/** Head, clew and tack of the sails on the stays. */
export const staySails={mainStaysail:[[64.1,106.8],[66,83.7],[91.5,77.8]],mainTopStaysail:[[66.5,115],[69.2,97.4],[91.5,91.4]],staysail:[[106.5,64],[117.3,32.2],[134.9,30.7]],jib:[[112,63.2],[127.7,35.9],[152.6,34.9]]}
export const nest=[[57.3,110.2],[60.2,116.2]]
export function check(){
  const at=lineAt([...stern].slice(5,10).map(([x,z])=>[z,x]),13.6),fore=lineAt([...stem].reverse().map(([x,z])=>[z,x]),13.6)
  return {length:stem[0][0]-stern.at(-1)[0],water:fore-at,breadth:2*Math.max(...stations.flatMap(x=>section(x).map(q=>q[0]))),nest:(nest[0][1]+nest[1][1])/2-13.6}
}
