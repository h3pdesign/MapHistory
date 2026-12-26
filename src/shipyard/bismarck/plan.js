// Measures of the Bismarck in metres. x is the frame number: metres forward of the after end of the waterline, as the frames of
// German warships were counted. z is the height above the keel, y the distance from the middle line.
// given: written in the sources of texts.js. Everything else here was worked out so that the finished hull has the given figures.
export const given={length:251,waterline:241.55,beam:36,draught:9.33,depth:15,plane:5740,block:.55,midship:.97,armourDeck:10.3,battery:12.6,belt:[32,202.7],turrets:{A:192.55,B:174.35,C:64.35,D:46.15},
  bulkhead:[[46.15,3],[64.35,3.8],[120.8,5.4],[174.35,3.5],[192.55,3]],propeller:4.7,rudder:24.21,barrel:19.63,shell:1.672}
export const water=given.draught
export const lineAt=(points,x)=>{
  if(x<=points[0][0])return points[0][1]
  for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i];if(x<=c)return b+(d-b)*(x-a)/(c-a)}
  return points.at(-1)[1]
}
// Half breadths on the waterline and at the upper deck.
const wet=[[0,0],[4,2.6],[10,4.9],[20,7.6],[32,10.3],[46,12.9],[64,15.5],[80,17.1],[98,18],[134,18],[148,17.1],[160,15.3],[174,12.4],[192.5,8.5],[202.7,6.4],[215,4],[230,1.5],[241.55,0]]
const dry=[[-3.2,0],[-2.6,2.6],[-.5,4.7],[4,6.5],[10,8.3],[20,10],[32,12],[46,14.2],[64,16.3],[80,17.5],[98,18],[137,18],[150,17.5],[160,16.5],[174,14.7],[192.5,12],[202.7,10.4],[215,8.2],[230,4.5],[241,1.6],[247.8,0]]
const smooth=(points,x)=>{const s=1.5;return (lineAt(points,x-s)+2*lineAt(points,x)+lineAt(points,x+s))/4}
export const deckHalf=x=>x<=-3.2||x>=247.8?0:Math.min(18,x<4||x>240?lineAt(dry,x):smooth(dry,x))
export const waterHalf=x=>x<=0||x>=241.55?0:Math.min(18,x<4||x>237?lineAt(wet,x):smooth(wet,x))
/** Height of the upper deck at the side. */
export const deck=x=>x<60?15+.5*((60-x)/63)**2:x<150?15:15+3.4*((x-150)/98)**1.8
export const belowDeck=[['battery',12.6],['armour',10.3],['upperPlatform',7.9],['middlePlatform',5.5],['lowerPlatform',3.2],['tank',1.7]]
/** Lowest point of the hull at a frame. */
const under=[[-3.2,14.2],[-2.4,11.6],[0,9.33],[4,7.9],[9,6.1],[16,3.6],[24,1.2],[31,0],[232,0],[235,.35],[238,1.2],[240.2,3],[240.6,5],[241.55,9.33],[243.2,12.4],[245.6,15.7],[247.8,18.4]]
export const keel=x=>lineAt(under,x)
export const profile=under
const full=[[0,1.2],[20,1.5],[40,2.6],[64,5.5],[90,18],[110,32],[132,32],[148,14],[166,6],[192,3.2],[212,1.9],[241,1.2]]
/** Half breadth of the hull at a frame and height. */
export function half(x,z){
  const low=keel(x),top=deck(x)
  if(z<low-.001||z>top+.01)return 0
  if(z>=water||low>=water){
    const from=Math.max(water,low),k=(z-from)/Math.max(.01,top-from),a=low>=water?0:waterHalf(x)
    return a+(deckHalf(x)-a)*(low>=water?Math.sqrt(k):x>150?k**1.25:k)
  }
  const k=(z-low)/(water-low)
  return waterHalf(x)*(1-(1-k)**lineAt(full,x))
}
/** Limits of the 22 sections, counted from the stern. */
export const sections=[0,10.5,20.5,32,42.5,55,70.5,83,98,106,117,129,132.5,143,154,166,179,186.7,202.7,210,224,233,241.55]
export const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII']
export const sectionAt=x=>roman[Math.max(0,Math.min(21,sections.findIndex(s=>s>x)-1))]
/** Distance of the torpedo bulkhead from the outer hull. */
export const inboard=x=>lineAt(given.bulkhead,x)
/** The figures of the finished drawing. */
export function check(){
  const step=.25,h=water/40
  let plane=0,volume=0,mid=0
  for(let x=step/2;x<241.55;x+=step){
    plane+=2*waterHalf(x)*step
    let a=0
    for(let z=h/2;z<water;z+=h)a+=2*half(x,z)*h
    volume+=a*step
    if(Math.abs(x-120.875)<.01)mid=a
  }
  return {length:247.8+3.2,waterline:241.55,beam:2*waterHalf(120),plane,block:volume/(241.55*36*water),midship:mid/(36*water),volume}
}
