import {round,lineAt,halfAt} from '../../resolution/plan.js'
import {fromFrames} from '../shape.js'
import {spar,step} from '../rig.js'

/**
 * HMS Beagle as measured on the Admiralty draughts of her class, the ten-gun brigs of 235 tons, in Royal Museums Greenwich, in feet.
 * ZAZ5135: inboard profile and decks, 1807. ZAZ5138: side, waterlines and stern, 1808. ZAZ5140: body plan. ZAZ4855: rooms, 1817.
 * The points are pixels of the published pictures, enlarged, and become feet here. The scale is that of the bar on each sheet.
 * What changed in 1831 comes from FitzRoy's own words, from the plan of the poop cabin and from the sketch of P. G. King.
 */
const D=([x,y])=>[(x-344)/36.26,(820-12*Math.min(1,Math.max(0,(x-500)/1000))-y)/36.26],P=list=>round(list.map(D),3)
export const side=(x,y)=>[(x-1395)/35.35,(1190-y)/35.35]
const S=list=>round(list.map(q=>side(...q)),3)
/** Places along the ship on the two inboard plans. */
export const dx=x=>(x-344)/36.26
export const rx=x=>(x-303)/20.3+8.3
export const masts={mizzen:6,main:32.8,fore:73.7}
export const recorded={deck:90,breadth:24,hold:11}

/** Upper deck as built. In 1831 it was raised by eight inches aft and twelve forward. */
export const flushDeck=P([[230,287],[400,290],[650,300],[1000,317],[1400,325],[1700,332],[2000,338],[2500,343],[3000,347],[3640,350]])
export const raisedBy=x=>(8+4*Math.min(1,Math.max(0,x/90)))/12
export const upperDeck=flushDeck.filter((_,i,l)=>i%3===0||i===l.length-1).map(([x,z])=>[x,z+raisedBy(x)])
/** The floor of the mess room lies ten inches lower than the rest. */
export const lowerDeck=P([[400,527],[650,525],[955,531],[960,545],[1366,547],[1372,515],[2000,527],[2390,532],[2900,541],[3420,547]])
export const floor=P([[350,240],[420,340],[480,430],[570,512],[650,562],[800,612],[1000,655],[1350,690],[1700,710],[2000,713],[2500,713],[2800,703],[3050,680],[3200,655],[3300,628],[3420,585],[3500,540]])
export const poop=[[-4.9,19.75],[12,19.2]],forecastle=[[75.6,18.7],[92,19.9]]

/** Half frames of the body plan, extended upwards for the raised bulwark of 1831. */
const f=(x,list)=>({x,points:[...list,[list.at(-1)[0]-.1,21.5]]})
export const frames=[
  f(-2.6,[[.5,13.3],[4,13.8],[6.9,14.2],[7.3,15],[7.2,16.5],[6.9,18.5]]),f(0,[[.5,11],[3,11.8],[5.5,12.5],[7.4,13.3],[7.9,14.3],[7.9,16],[7.7,18.2]]),
  f(3.2,[[.5,6.8],[.8,8.1],[1.38,8.9],[2.7,9.94],[3.84,10.3],[4.8,10.8],[7.25,11.7],[8.2,12.9],[8.4,14.4],[8.35,16],[8.1,18]]),
  f(7.9,[[.5,2.1],[.81,4.35],[1.38,5.7],[2.33,6.9],[3.75,8.1],[5.74,9.4],[8.2,10.6],[8.9,11.6],[9.35,13],[9.35,15],[9.1,18]]),
  f(12.6,[[.53,.95],[.72,2.1],[1.2,3.4],[1.95,4.5],[2.9,5.7],[4.7,6.9],[5.55,7.5],[7.06,8.3],[8.67,9.4],[9.7,10.6],[10.1,12.2],[10.05,14],[9.8,16.6]]),
  f(17.3,[[.45,.4],[.81,1.5],[1.76,2.8],[2.9,4.2],[5.36,6],[8.67,8.1],[10.1,9.6],[10.6,11.6],[10.6,13.3],[10.3,16.4]]),
  f(26.7,[[.4,.3],[1.38,1.5],[2.9,2.9],[6.1,4.8],[8.6,6.35],[10.4,8.1],[11.2,9.8],[11.45,11.5],[11.3,13.8],[10.9,16.2]]),
  f(36.2,[[.35,.05],[2.4,1.5],[4.1,2.55],[6.5,3.95],[8.5,5.1],[10.1,6.5],[11.2,8],[11.75,9.6],[11.8,11.5],[11.55,13.9],[11.2,16.2]]),
  ...[45,54].map(x=>f(x,[[.35,.03],[3.92,2.08],[4.68,2.37],[6.76,3.56],[8.28,4.45],[9.64,5.4],[11.02,7.05],[11.5,7.77],[11.84,8.9],[12,11],[11.98,11.8],[11.69,14.2],[11.4,16.2]])),
  f(65.8,[[.35,.1],[2.9,2.05],[5.3,3.4],[7.6,4.7],[9.5,6.2],[10.8,8],[11.45,9.9],[11.6,11.5],[11.4,14],[11.15,16.2]]),
  f(70.3,[[.4,.2],[2.9,2.6],[5.3,4.1],[7.2,5.4],[9,7],[10.3,8.9],[10.95,10.9],[11.1,12.3],[11,14.2],[10.85,16.2]]),
  f(75.2,[[.4,.7],[1.84,2.5],[3.9,4],[5.8,5.3],[7.7,6.9],[8.85,8],[9.6,8.9],[10.36,10.4],[10.55,11.7],[10.65,14.2],[10.5,16.2]]),
  f(79.8,[[.4,1.7],[1.84,3.5],[3.54,5.1],[5.15,6.6],[7.1,8.5],[8.4,10.4],[8.9,11.7],[9.35,13.4],[9.5,16.2],[9.45,17.4]]),
  f(84.4,[[.5,4.6],[1.74,6.3],[3.54,8.5],[4.5,9.5],[6,11.5],[6.76,13.4],[7.1,15.1],[7.15,17.5]]),
  f(88.3,[[.4,9.2],[1.2,10.6],[2.3,12.2],[3.3,14],[3.9,16],[4.1,18.5]]),f(90.4,[[.35,14],[1,15.5],[1.6,17],[1.9,19]])]
export const section=fromFrames(frames)
export const stations=[3.2,7.9,12.6,17.3,26.7,36.2,47,56.3,65.8,70.3,75.2,79.8,84.4,88.3]
export const lines={
  waleLow:S([[1210,625],[1295,650],[1370,690],[1450,723],[1530,740],[1630,752],[1980,772],[2220,785],[2500,795],[2820,811],[3130,820],[3420,823],[3890,818],[4200,808],[4560,785],[4600,783]]),
  strake:S([[1200,570],[1295,577],[2045,630],[2400,645],[2880,665],[3130,670],[3490,677],[3835,673],[4430,648],[4640,636]]),
  rail:P([[160,138],[193,140],[620,163],[1000,180],[1500,196],[2000,204],[2500,206],[2985,200],[3250,188],[3650,172]])}
/** Bulwark on the voyage: poop aft, forecastle forward, between them the height that FitzRoy's ship had above the raised deck. */
export const railVoyage=x=>x<=12?lineAt(poop,x)+.35:x>=75.6?lineAt(forecastle,x)+.35:lineAt(upperDeck,x)+4.4
export const railAt=(x,built)=>built?lineAt(lines.rail,x):railVoyage(x)
export const stem=S([[4650,480],[4641,530],[4631,580],[4616,630],[4596,700],[4581,750],[4566,785],[4530,850],[4485,940],[4430,1010],[4330,1095],[4230,1145],[4100,1180],[4000,1190]])
export const post=[side(1585,1190),side(1382,700)]
export const counter=S([[1382,700],[1370,690],[1320,672],[1270,645],[1255,600],[1240,555],[1222,505],[1208,488]])
export const cutwater=S([[4850,560],[4844,600],[4834,640],[4796,690],[4736,735],[4676,780],[4616,840],[4536,920],[4476,1000],[4396,1080],[4300,1160],[4225,1192]])
/** Rabbets of stem and stern post, where the written length of the deck ends. */
export const rabbet={fore:S([[4602,690],[4585,735],[4566,785]]),aft:S([[1378,690],[1398,740],[1420,790]])}
export const rudder=S([[1320,672],[1345,735],[1360,800],[1360,860],[1400,1000],[1445,1150],[1457,1193],[1580,1203],[1540,1100],[1470,940],[1390,765],[1382,700]])

/** Spars of a ten-gun brig from John Edye's tables, 1832, there in yards and inches. */
const yd=(yards,inches,thick)=>spar(yards*3+inches/12,thick)
export const spars={fore:yd(15,18,16),main:yd(18,6,17.75),bowsprit:yd(12,0,17),foreTop:yd(10,12,10),foreGallant:yd(6,18,6),foreYard:yd(16,0,11),foreTopYard:yd(12,18,8),foreGallantYard:yd(8,24,6),
  mainTop:yd(10,12,10),mainGallant:yd(6,18,6),mainYard:yd(16,11,11),mainTopYard:yd(12,18,8),mainGallantYard:yd(8,24,6),boom:yd(16,32,11),gaff:yd(10,4,7.5),jibboom:yd(9,0,8),spritsailYard:yd(12,18,8)}
/** Mizzen mast and spanker of the voyage are not in the tables. Their size is an estimate. */
export const guessed={mizzen:spar(40,12),mizzenTop:spar(26,7),gaff:spar(20,6),boom:spar(25,7)}
const channel=()=>round(lines.strake.map(([x,z])=>[x,z+.1]),1),foot=x=>lineAt(lines.strake,x)-2.3,mast=m=>step({eye:.36,channel,foot,clear:8,...m})
const main=()=>mast({x:masts.main,heel:4.1,low:spars.main,head:7.6,top:spars.mainTop,topHead:3.6,gallant:spars.mainGallant,pole:5,wide:4.2,yards:[['mainYard',spars.mainYard],['mainTopYard',spars.mainTopYard],['mainGallantYard',spars.mainGallantYard]],sails:['mainCourse','mainTopsail','mainGallantSail'],shrouds:[2195,2252,2308,2368,2542].map(x=>side(x,0)[0]),stays:[1958,2008].map(x=>side(x,0)[0]),show:15})
const fore=()=>mast({x:masts.fore,heel:4.6,low:spars.fore,head:7,top:spars.foreTop,topHead:3.6,gallant:spars.foreGallant,pole:5,wide:4,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard],['foreGallantYard',spars.foreGallantYard]],sails:['foreCourse','foreTopsail','foreGallantSail'],shrouds:[3661,3707,3757,3807,3987].map(x=>side(x,0)[0]),stays:[3415,3472].map(x=>side(x,0)[0]),show:14})
export const asBuilt={main:main(),fore:fore()}
export const rigged={mizzen:mast({x:masts.mizzen,heel:8,low:guessed.mizzen,head:5,top:guessed.mizzenTop,topHead:0,pole:3,wide:2.6,shrouds:[-.6,1.6,3.8],show:12}),main:main(),fore:fore()}

/** The poop cabin after its plan (Cambridge University Library). Places in feet, port positive. */
export const cabin=(px,py)=>[-2.35+(647-py)/45.3,(516-px)/45.3]
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0]))),end=l=>lineAt(l.map(([x,z])=>[z,x]).sort((a,b)=>a[0]-b[0]),13)
  return {deck:end(rabbet.fore)-end(rabbet.aft),breadth:2*widest,hold:lineAt(flushDeck,47)-.2-1.93}
}
/** A deck seen from above: the half-breadths of the frames at a height over the deck. */
export const planAt=(deck,up,from,to)=>{const xs=[from];for(let x=Math.ceil(from)+1;x<to-.4;x+=x>80?.8:2)xs.push(x);return round([...xs,to].map(x=>[x,Math.max(.4,halfAt(section(x),lineAt(deck,x)+up))]),2)}
