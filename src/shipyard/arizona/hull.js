// The hull of the Arizona and the Pennsylvania in metres, measured on the Arizona's plans of 1941: the sisters were alike under water and in the armour of the hull.
// n is the frame, four feet apart, counted from the forward perpendicular; x starts at the after one, where the stern ends.
import {lineAt} from '../bismarck/plan.js'

export const N=n=>182.88-1.2192*n,water=8.79,L=185.32
/** Heights of the decks above the keel: inner bottom, second and first platform, third, second, main, upper and superstructure deck. */
export const decks={T:1.02,P:3.92,F:6.4,D:9.1,S:11.58,M:14.15,U:16.5,O:19.05},{T,P,F,D,S,M,U}=decks
export const stern=[[.75,M],[0,9.6],[.15,8.6],[1.2,7],[2.9,6.4],[8.3,6.35],[14.9,4.6],[18.2,3.7],[22.2,1.9],[26.7,0]],stem=[[172,0],[178,.25],[182.3,.55],[184.2,1.2],[185.05,2.1],[185.32,3],[185.15,3.9],[184.5,5.5],[182.95,8.79],[182.3,10.6],[182.25,12.3],[182.6,14.3],[183.6,U]]
/** Half breadths by frame at 2.2 m, at the platforms, the third deck, the upper edge of the bulge, the hull above it, the main and the upper deck. */
export const Z=[2.2,P,F,D,11.3,11.45,M,U],table=[
  [149.3,[,,,.3,.6,.6,.95]],[147,[,,,1.9,2.3,2.3,2.4]],[144,[,,.3,3.6,4.15,4.15,4.4]],[140,[,,2.1,5.6,6.15,6.15,6.6]],[136,[,.2,4,7.4,7.85,7.85,8.25]],[133.4,[,2.2,5.2,8.7,9,9,9.35]],[132,[,3.6,8,11.2,10.8,9.6,9.85]],[128,[1.6,6.5,12.3,12.85,11.6,11.1,11.25]],[124,[5.5,9,12.7,13.5,12.6,12,12.1]],[120,[9.3,11.65,13.3,14,13.4,12.5,12.6]],
  [114,[12.5,13.8,14.4,14.6,14.1,13.3,13.5]],[108,[14.4,15,15.5,15.6,15,13.9,14.1]],[102,[15.3,15.65,16,15.8,15.4,14.05,14.15]],[90,[16,16.05,16.19,16,15.6,14.1,14.25]],[87.81,[16,16.05,16.19,16,15.6,14.1,14.25]],[87.79,[16,16.05,16.19,16,15.6,14.1,14.25,14.25]],[77.6,[16.05,16.1,16.19,16.1,15.6,14.1,14.25,14.25]],[77,[16.05,16.1,16.19,16.1,15.6,14.1,14.25,15]],[64.4,[16,16.05,16.19,16.05,15.55,14.1,14.25,15]],[64,[16,16.05,16.15,16,15.5,14.1,14.2,14.6]],
  [54,[15.6,15.75,16.05,15.8,15.25,14,14.1,14.6]],[48,[15,15.3,15.5,15.3,14.8,13.8,13.9,14.4]],[44,[14.4,14.7,14.95,14.9,14.4,13.4,13.55,14]],[40,[13.5,13.85,14.15,14.1,13.6,13,13.1,13.1]],[36,[12.3,12.7,13.05,13.2,12.95,12.3,12.45,12.45]],[32,[10.9,11.35,11.85,12,11.85,11.5,11.7,11.6]],[30.5,[10.3,10.8,11.3,11.4,11.4,11.1,11.3,9.9]],[28,[9.3,9.9,10.45,10.6,10.6,10.5,10.8,9.75]],[24,[7.7,8.3,8.9,9,9.2,9.2,9.8,9.5]],
  [20,[6.1,6.6,7.1,7.2,7.4,7.4,8.55,8.7]],[16,[4.8,4.95,5.2,5.15,5.4,5.45,7.2,7.6]],[12,[3.85,3.6,3.7,3.4,3.7,3.75,5.5,6.3]],[9,[3.15,2.7,2.7,2.3,2.5,2.55,4,5.8]],[6,[2.3,2.1,1.85,1.3,1.4,1.45,2.6,5.3]],[4,[1.7,1.75,1.35,.85,.8,.85,1.7,4.6]],[2,[1.15,1.35,.75,.4,.4,.45,.9,3.5]],[.2,[.75,.8,.4,.1,.1,.1,.3,2]],[-.55,[.5,.6,.25,.05,.05,.05,.05,.3]]]
/** Cross-sections of a table: from the keel, or from the edge of the stern above it, up to the deck. */
export const cutsOf=(Z,table)=>[...table.map(([n,list])=>{const x=N(n),low=Math.max(0,lineAt([...stern.slice(1),...stem.slice(0,6)],x)),p=[];list.forEach((y,i)=>{if(y!=null&&Z[i]>low+.1)p.push([Z[i],y])});const [,w]=p[0];return [x,p[0][0]<3&&low<1.2?[[low,w*.56],[low+(2.2-low)*.14,w*.76],[low+(2.2-low)*.45,w*.91],...p]:[[low,.12],...p]]}),[185.32,[[1.5,.02],[4,.05],[U,.02]]]]
/** Walls in the side, from inside: the torpedo bulkhead, two of the oil tanks and the old side of the ship behind the bulge. */
const inmost=[[127,8.2],[115,8.4],[109,10.65],[103,11.1],[60,11.2],[54,11.1],[48,10.5],[43,9.7],[37,8.1],[30,6.6],[24.5,5.2]],at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0])
export const skins=cuts=>{
  const shell=x=>lineAt(cuts.map(([q,p])=>[q,lineAt(p,P)]),x),wall=k=>({at:P,lean:0,to:D,list:at(inmost).map(([x,y])=>[x,y+(shell(x)-y)*k])})
  return {walls:[wall(0),wall(.36),wall(.66)],wallFill:['oil','oil','void'],torpedoWall:0}
}
const belt=[N(127),N(24.5)]
export const armour=cuts=>{
  const old=x=>lineAt(cuts.map(([q,p])=>[q,lineAt(p,11.45)]),x)+.35
  return {plates:[['belt',...belt,8.1,S,343,old,old],['lowBelt',...belt,6.25,8.1,343,old,old,'',203],['steeringBelt',N(142),belt[0],6.5,D,203]],
    deckPlates:[['armourDeck',...belt,S+.06,121],['splinterDeck',...belt,D+.02,38,[3.6,6.3,2.4],'low'],['aftDeck',N(142),belt[0],D+.04,63]],
    endPlates:[['endBulkhead',belt[0],6.25,S,330],['endBulkhead',belt[1],6.25,S,330],['endBulkhead',N(142),6.5,D,343]],thick:{turret:'127-457',barbette:'114-330',torpedo:76}}
}
export const under={
  shell:{r:.178,l:1.26,kinds:[[1.26,'#5d6b52']],charge:[[.62,.18],[1.24,.18]]},
  shafts:[[[14.4,2.25],[N(103),3.2]],[[23.2,2.75],[N(103),3.45]]],screws:[{x:14.32,y:2.25,z:2.25,r:1.85,blades:3,shaft:14,rise:.29},{x:23,y:7.96,z:2.75,r:1.85,blades:3,shaft:16,rise:.33}],
  rudders:[{x:2.1,x2:10.3,y:0,z:.1,z2:6.05,side:[[2.35,6.05],[6.9,5.5],[7.1,3.3],[10,3.25],[10.35,2.8],[10.3,.5],[9.8,.1],[2.4,.1],[2.1,.6],[2.1,5.6]]}]}
