import {round,lineAt} from '../../resolution/plan.js'
import {fromLevels} from '../shape.js'
import {spar,step} from '../rig.js'

/**
 * Fregatten Jylland in Danish feet of 0.31385 m. x starts at the after stem post, z at the top of the keel.
 * lx, lz: sheer plan of the steam frigates, 1852 (Orlogsværftet, G 1859), fitted to the written length of 204 feet 4 inches.
 * my, mz: midship section of 1855, inscribed "Sjælland, Niels Juel & Jylland" (G 1862).
 * wx, wz: sail plan by Erik Werge (Steensen 1965, p. 60), fitted to its three written heights and lengths in metres.
 */
export const DANISH=.31385
export const recorded={deck:204+4/12,breadth:42,truck:54/DANISH,over:95/DANISH}
export const WATER=16.6
export const lx=px=>(px-152)/6.817,lz=py=>WATER+(240-py)/6.817
export const my=px=>(px-667)/24.45,mz=py=>(1440-py)/24.45
const W=4.542
export const wx=px=>(px-470)/W,wz=py=>WATER+(992-py)/W
const x0=.6

export const gunDeck=round([[-5,23.4],[18,22.6],[52,21.9],[100,mz(910)],[130,21.8],[155,22.5],[177,23.6],[205,25.6]],4)
export const upperDeck=round([[-10,31.1],[18,29.9],[52,29.1],[100,mz(735)],[130,28.9],[155,29.6],[177,30.7],[210,33]],4)
export const banjer=round([[8,15.4],[60,14.7],[110,mz(1083)],[150,14.9],[196,16.4]],4)
export const floor=round([[11.6,9],[16,6.4],[22,4.7],[30,3.6],[42,2.9],[60,2.4],[90,2.2],[130,2.3],[155,2.8],[172,3.8],[183,5.2],[190,7.4]],4)
const rail=round([[-11.4,34.9],[0,34.4],[22,33.7],[66,33],[100,mz(635)],[140,33.3],[167,34.2],[190,35.6],[213,37.2]],4)
/** Solid side and the hammock nettings above it, which stop at the gangway. */
export const railAt=x=>lineAt(rail,x)+2.3*Math.min(1,Math.max(0,(x+11)/8))
export const bulwark=x=>lineAt(rail,x)

/* ---- hull: waterlines of the sheer plan, 2.8 feet apart, with the midship section between them ---- */
const F=[[11.3,x0],[25,1.6],[38,4.2],[56.3,8],[72.6,10.2],[83.7,11.6],[97,12.6],[110,12.8],[122,12],[133.8,10.3],[145.5,8.3],[151.4,7],[165.8,4.2],[175.5,2.3],[187,x0]]
const low=(most,power)=>F.map(([x,h])=>[x,Math.max(x0,most*(h/12.8)**power)])
export const section=fromLevels([
  {z:.5,half:low(3.6,1.5)},{z:1.3,half:low(7.6,1.25)},{z:2.6,half:F},
  {z:5.4,half:[[11.3,x0],[18,2],[27,5],[38,9],[49.8,11.6],[66.8,14.6],[89,17.1],[105,17.6],[120,16.9],[133.8,15.3],[149.5,11.7],[165.8,7.7],[178.8,3.6],[190,x0]]},
  {z:8.2,half:[[11.3,.8],[18,4],[27,8],[34,10.6],[44,13.6],[55,15.8],[66.8,17.6],[80,18.9],[105,19.7],[125,18.6],[140.3,15.9],[156.6,12.9],[167.7,10.1],[174.2,7.7],[179.4,5.2],[191.6,x0]]},
  {z:11,half:[[11,1.2],[21.5,7.7],[27,10.3],[34,13],[44.6,15.8],[55,17.7],[66.8,19.2],[80,20.3],[105,20.8],[125,20],[140,18],[156.6,15.1],[169,11.6],[178.8,7.7],[193.4,x0]]},
  {z:13.8,half:[[8,x0],[11,4],[15.9,7.8],[21,10],[27,12.9],[34,15.6],[44,17.9],[55,19.4],[66.8,20.5],[85,21.3],[105,21.4],[125,20.9],[145.5,18.4],[162.8,15.5],[170.3,13.4],[179.4,10.1],[188,5.4],[195.2,x0]]},
  {z:16.6,half:[[.5,x0],[5.8,4.6],[14.6,9.6],[19.8,12.2],[25,15],[34.2,17.6],[44,19.4],[55,20.5],[66.8,21.1],[90,21.5],[115,21.5],[130,21],[145.5,19.4],[162.8,17],[169,15.5],[179.4,12.4],[188,8],[194,3.8],[197.2,x0]]},
  {z:22,half:[[-4.2,9],[.9,13.9],[10.7,16.4],[22.4,18.5],[32.9,19.8],[51,21],[80,21.5],[105,21.6],[130,21.3],[156.6,19.6],[171.6,18.2],[179.4,16.6],[185.3,14.6],[196.4,9.4],[202,4.4],[204,x0]]},
  {z:x=>lineAt(upperDeck,x)+.4,half:[[-8.4,11],[-4,13.4],[.9,14.4],[10.7,15.9],[22.4,17.5],[51,19.6],[80,20],[105,20.1],[130,19.9],[156.6,18.6],[171.6,17.4],[185.3,15],[196.4,10.6],[204,5.8],[208.6,x0]]},
  {z:bulwark,half:[[-11.4,10.4],[-8,12.4],[0,13.7],[22.4,16.6],[51,18.9],[105,19.4],[130,19.3],[156.6,18.2],[171.6,17.2],[185.3,15],[196.4,11.2],[206,5.4],[211.6,x0]]},
  {z:x=>bulwark(x)+2.3,half:[[-11.4,10.4],[-8,12.3],[0,13.6],[22.4,16.5],[51,18.8],[105,19.3],[130,19.2],[156.6,18.1],[171.6,17.1],[185.3,14.9],[196.4,11.2],[206,5.4],[211.6,x0]]}])
export const stations=[1,6,12,20,30,42,56,72,90,106,122,138,152,166,178,188,196,202]
export const halfDeck={
  upper:[[-10.6,9.8],[-8,12.2],[-3.6,13.6],[2,14.4],[10.7,15.9],[22.4,17.5],[51,19.6],[80,20],[105,20.1],[130,19.9],[156.6,18.6],[171.6,17.4],[185.3,15],[196.4,10.4],[204,5.4],[208.8,.6]],
  gun:[[-5.2,8.6],[-3,11.6],[.9,14],[10.7,16.4],[22.4,18.5],[32.9,19.8],[51,21],[80,21.5],[105,21.6],[130,21.3],[156.6,19.7],[171.6,18.3],[179.4,16.7],[185.3,14.8],[196.4,9.6],[202,4.8],[204.4,.6]]}
export const stem=round([[212.4,39.6],[211.6,36.6],[209.4,32.4],[205,25],[197.4,16.6],[191.8,8.5],[188,2.6],[184,0]],4)
export const cutwater=[[221.4,38.6],[219.6,36.4],[wx(1452),wz(917)],[206.8,24.7],[wx(1370.5),WATER],[193.3,8.5],[190,2],[186.4,-1.4]]
export const counter=[[.4,16.9],[-4,21.7],[-6.2,24.7],[-8.4,29.8],[-11.3,34.9],[-11.4,35.2]]
/** The body post before the screw. The rudder hangs on a second post at x=0. */
export const post=[[11.4,0],[10.6,15.2]]

/* ---- ports: middle of each, from the sail plan. Numbers as in the hit drawing (Steensen p. 28), 1 is the foremost gun. ---- */
const GUNS=[21.2,31.9,42.7,53.4,64.2,74.9,85.7,96.4,111.4,122.1,132.8,143.5,154.2,164.9,175.6]
export const SPARE=[104,192.2]
const at=(l,w)=>l.map(x=>x-w/2)
export const gunPorts=at([...GUNS.slice(0,8),SPARE[0],...GUNS.slice(8),SPARE[1]],3.4)
export const emptyPorts=at(SPARE,3.4)
const UPPER=[27,47,58,69,79.6,144,173.6]
export const deckPorts=at([...UPPER,185.8],3)
export const deckEmpty=at([185.8],3)

/* ---- masts and yards from the sail plan; those of the main mast are also written in Steensen, p. 59 ---- */
export const masts={mizzen:30.2,main:85.2,fore:165.1}
export const spars={main:spar(90.4,34),fore:spar(90.9,33),mizzen:spar(75.2,24),mainTop:spar(54.6,18),foreTop:spar(51.7,17.5),mizzenTop:spar(43.6,13),mainGallant:spar(36,11),foreGallant:spar(34,10.5),mizzenGallant:spar(28,8),
  mainYard:spar(28/DANISH,21),mainTopYard:spar(24/DANISH,17),mainGallantYard:spar(14/DANISH,10.5),mainRoyalYard:spar(32,7),foreYard:spar(80,20),foreTopYard:spar(68.7,16.5),foreGallantYard:spar(41.4,10),foreRoyalYard:spar(28.4,6.5),
  crossjack:spar(68,14.5),mizzenTopYard:spar(48,11.5),mizzenGallantYard:spar(33.7,8),mizzenRoyalYard:spar(24.2,5.5),bowsprit:spar(41,33),jibboom:spar(57,14.5),boom:spar(50.6,13),gaff:spar(42.4,10.5)}
export const channel=gunDeck.map(([x,z])=>[x,z+6.7])
const mast=(name,heel,head,topHead,truck,hoist,wide,shrouds,stays)=>{
  const s=k=>spars[name+k],topTree=heel+spars[name].feet-head+s('Top').feet-topHead,m={x:masts[name],heel,low:spars[name],head,top:s('Top'),topHead,gallant:s('Gallant'),pole:truck-topTree-s('Gallant').feet,wide,shrouds,stays,eye:.5,channel:()=>channel,foot:x=>lineAt(gunDeck,x)+.6,hoist:hoist.map(wz),
    yards:[name==='mizzen'?'crossjack':name+'Yard',name+'TopYard',name+'GallantYard',name+'RoyalYard'].map(id=>[id,spars[id]]),sails:[name+'Course',name+'Topsail',name+'GallantSail',name+'RoyalSail']}
  return step(m)
}
export const rigged={
  mizzen:mast('mizzen',14.9,11,7.7,wz(343),[737,558,452,374],8,[16,19.4,22.8,26.2,29.4],[12]),
  main:mast('main',11,14.6,7.7,wz(213),[718,480,350,257],12.2,[60,64,68,72,76,80,83.6],[50.6,55]),
  fore:mast('fore',5,12.8,7.7,wz(258),[722,512,392,301],11.6,[141,145,149,153,157,161,164.4],[133,137])}
rigged.mizzen.bare=[0]
/** Before the battle the topgallant yards were sent down to the deck. The masts stayed up. */
export const cleared=Object.fromEntries(Object.entries(rigged).map(([k,m])=>[k,{...m,yards:m.yards.slice(0,2),at:m.at.slice(0,2)}]))
export const slope=.376,sprit={x:200,z:34.8}
/** Hits of 9 May 1864 on hull and funnel, from the drawing on p. 28. Its masts give the scale, 14.72 points to a foot. */
const aft=(x,y)=>[masts.main+(x-1520)/14.72,WATER+(480-y)/14.72],fwd=(x,y)=>[masts.fore+(x-1135)/14.72,WATER+(770-y)/14.72]
export const hits=[aft(165,310),aft(295,322),aft(825,360),aft(897,455),aft(1275,466),aft(757,138),aft(1105,145),aft(1180,172),aft(1240,222),aft(1298,155),aft(1365,272),aft(1440,300),aft(1775,433),aft(1775,160),fwd(405,440),fwd(678,228),fwd(1078,685),fwd(1625,662)]
export function check(){
  const widest=Math.max(...stations.flatMap(x=>section(x).map(q=>q[0])))
  const jib=(30+spars.jibboom.feet)*Math.cos(slope)+sprit.x,boom=masts.mizzen-1-spars.boom.feet
  return {deck:lx(1545)-lx(152),breadth:2*widest,truck:rigged.main.truck-WATER,over:jib-boom}
}
