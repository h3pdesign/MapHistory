// Measures of the Bismarck in metres, read from the general plans of her yard (Blohm & Voss, ship 509, scale 1:200) and checked with
// the figures given in the sources of texts.js. x is the frame number: metres forward of the after perpendicular.
// z is the height above the keel, y the distance from the middle line. Read to about a decimetre.
export const given={length:251,waterline:241.55,beam:36,draught:9.33,plane:5740,block:.55,midship:.97,armourDeck:10.3,belt:[32,202.7],turrets:{A:192.55,B:174.35,C:64.35,D:46.15},propeller:4.7,rudder:24.21,barrel:19.63,shell:1.672}
export const water=given.draught
export const lineAt=(points,x)=>{
  if(x<=points[0][0])return points[0][1]
  for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i];if(x<=c)return b+(d-b)*(x-a)/(c-a)}
  return points.at(-1)[1]
}
const edge=[[-3.3,0],[-3,1.1],[-2,2],[0,3.2],[5,4.9],[10,6.35],[15,7.7],[20,8.8],[27,10.25],[32,10.9],[40,12.1],[46.15,12.95],[55,14.1],[64.35,15.1],[72,15.75],[81.3,16.45],[90,17],[98.3,17.4],[106,17.7],[113,17.8],[122,17.8],[134.1,17.6],[142,17.2],[150.1,16.65],[157,16.1],[165,15.35],[174.35,14.4],[183,13.3],[192.55,12],[200,10.85],[207,9.8],[215,8.35],[224,6.25],[233,4.25],[241.5,2.2],[246.9,1],[247.5,.55],[247.75,0]]
const smooth=(f,x)=>{const s=1.5;return (f(x-s)+2*f(x)+f(x+s))/4}
/** Half breadth of the upper deck. */
export const deckHalf=x=>x<=-3.3||x>=247.75?0:x<0||x>240?lineAt(edge,x):Math.min(17.8,smooth(q=>lineAt(edge,q),x))
const sheer=[[-3.3,16.65],[0,16.5],[12.5,16.2],[32,15.75],[46.15,15.6],[64.35,15.35],[81.3,15.25],[98.3,15.1],[150,15],[174.35,15.3],[192.55,15.7],[210.8,16.3],[233,17.25],[247.75,18.15]]
/** Height of the upper deck at the side. */
export const deck=x=>smooth(q=>lineAt(sheer,q),x)
/** The deck is arched: so much higher in the middle than at the side. */
export const camber=x=>.4*(deckHalf(x)/18)**2
export const levels={battery:12.7,armour:10.3,upperPlatform:7.95,middlePlatform:5.5,lowerPlatform:3.1,tank:1.75}
export const belowDeck=Object.entries(levels)
// The outline from the side. After the hull ends above the rudders, the tube of the middle propeller reaches back once more.
export const stern=[[-3.3,16.65],[-2.6,15],[-2.05,13.9],[-1.2,11.6],[0,9.5],[1.5,8.6],[3,7.8],[6,7],[10.5,6.5],[14.8,6.1],[17.5,5.3],[18.2,4.2],[17.9,3.4],[17.2,3],[14,2.4],[15.5,1.8],[17.5,1.6],[21.4,1.3],[23.9,0]]
export const stem=[[239.9,0],[240.7,5.4],[241.2,8.1],[241.55,9.6],[242,11.1],[242.9,12.9],[244.2,14.6],[245.7,16.2],[247.1,17.4],[247.75,18.15]]
export const profile=[...stern,...stem]
const under=[[-3.3,16.65],[-2.6,15],[-2.05,13.9],[-1.2,11.6],[0,9.5],[1.5,8.6],[3,7.8],[6,7],[10.5,6.5],[14.8,6.1],[17.5,5.3],[18.2,4.2],[18.3,1.55],[21.4,1.3],[23.9,0],...stem]
/** Lowest point of the hull at a frame. */
export const keel=x=>lineAt(under,x)
// The twelve cross-sections of the plan as [height, half breadth].
const cuts=[
  [12.5,[[6.4,0],[6.75,1.5],[7,2.4],[7.4,3.2],[8.2,4.25],[9.2,5],[10.2,5.5],[11,5.8],[12.2,6.15],[13.5,6.5],[15,6.72],[16.2,6.85]]],
  [46.15,[[0,.6],[.9,2.6],[1.7,4.7],[1.8,6.3],[2.5,7.4],[3.3,7.85],[4,8.6],[5,9.8],[6,10.85],[7,11.4],[8.3,11.7],[10.5,12.2],[13,12.65],[15.6,12.85]]],
  [64.35,[[0,5.1],[.6,6.3],[1,7.4],[1.5,8.7],[2.1,10.1],[3,11.6],[4,12.7],[5,13.4],[6,13.85],[7,14.1],[8.2,14.15],[10.4,14.45],[13,14.75],[15.4,14.95]]],
  [81.3,[[0,6],[.3,8],[.6,9.6],[1.1,11.8],[2,13.1],[3,14.4],[4,15.1],[5,15.55],[6,15.8],[7,15.95],[8.4,15.85],[10.6,16],[13,16.2],[15.4,16.3]]],
  [98.3,[[0,12.9],[1,14.7],[2,16],[3,16.6],[4,16.95],[5,17.1],[6,17.2],[7,17.25],[8.4,17],[9.4,16.95],[11,17.05],[13,17.15],[15.2,17.2]]],
  [112.3,[[0,12.6],[.3,14],[.8,15.5],[1.5,16.5],[2.5,17.15],[4,17.6],[5.5,17.8],[7,17.85],[8.3,17.6],[9.5,17.5],[12,17.5],[15.1,17.55]]],
  [134.1,[[0,12.6],[.4,14.3],[1,15.5],[1.7,16.4],[2.5,16.9],[4,17.4],[5.5,17.6],[6.7,17.7],[8.2,17.45],[10,17.35],[12,17.35],[15.1,17.4]]],
  [150.1,[[0,12.85],[1,13.9],[2.2,15],[3,15.5],[4,15.9],[5,16.15],[6.8,16.35],[8.2,16.2],[10,16.25],[12,16.35],[15,16.5]]],
  [174.35,[[0,5.4],[.5,6.9],[1,8.4],[1.5,9.6],[2.2,10.7],[3,11.45],[4,12],[5,12.45],[6,12.75],[7,12.95],[8.3,13],[10.4,13.25],[12.8,13.7],[14,13.95],[15.4,14.3]]],
  [192.55,[[0,1.9],[.15,3.6],[.55,5.2],[1.25,6.1],[2.05,7],[3.05,7.7],[4.05,8.2],[5.05,8.65],[6.05,8.95],[7,9.15],[8.2,9.2],[10.4,9.55],[11.4,9.8],[12.9,10.35],[13.9,10.85],[14.9,11.4],[15.6,11.9]]],
  [210.8,[[0,.5],[.2,1.3],[.4,2],[.9,2.7],[1.7,3.5],[2.7,3.95],[3.7,4.4],[4.7,4.6],[5.7,4.75],[7.7,5],[9.7,5.35],[11.5,5.8],[12.7,6.3],[13.7,6.9],[14.7,7.7],[16.3,9.05]]],
  [233,[[0,.4],[.15,.9],[.5,1.35],[1,1.7],[1.5,1.85],[2.1,1.8],[3.1,1.5],[4.5,1.1],[5.5,.93],[6.5,.85],[8.5,.75],[9.5,.8],[11,.95],[12.2,1.25],[13.5,1.75],[14.5,2.2],[15.5,2.8],[16.5,3.4],[17.4,4]]]
]
// The plan leaves out the thickness of the plates.
const at=(i,z)=>z<cuts[i][1][0][0]?0:1.01*lineAt(cuts[i][1],z),swap=points=>points.map(([x,z])=>[z,x]),bow=swap(stem),aft=swap(stern.slice(0,11)).reverse()
function shape(x,z){
  if(x<=cuts[0][0]){const from=lineAt(aft,z),k=(x-from)/(cuts[0][0]-from);return k<=0||z<cuts[0][1][0][0]?0:at(0,z)*Math.sin(Math.min(1,k)*Math.PI/2)**.75}
  if(x>=233){const to=lineAt(bow,z),k=(to-x)/(to-233);return k<=0?0:at(11,z)*Math.min(1,k)**(z<4?.5:1)}
  const i=cuts.findIndex(c=>c[0]>x)-1,[a,b]=[cuts[i][0],cuts[i+1][0]],k=(x-a)/(b-a),p=at(i,z),q=at(i+1,z),h=b-a
  // Slopes at both ends as in the neighbours, without a new bulge.
  const slope=j=>{if(j===0||j===cuts.length-1)return j?(at(j,z)-at(j-1,z))/(cuts[j][0]-cuts[j-1][0]):(at(1,z)-at(0,z))/(cuts[1][0]-cuts[0][0]);const l=(at(j,z)-at(j-1,z))/(cuts[j][0]-cuts[j-1][0]),r=(at(j+1,z)-at(j,z))/(cuts[j+1][0]-cuts[j][0]);return l*r<=0?0:2*l*r/(l+r)}
  return (2*k**3-3*k*k+1)*p+(k**3-2*k*k+k)*h*slope(i)+(3*k*k-2*k**3)*q+(k**3-k*k)*h*slope(i+1)
}
/** Half breadth of the hull at a frame and height. */
export function half(x,z){
  const low=keel(x),top=deck(x)
  if(z<low-.001||z>top+.01)return 0
  const own=Math.max(0,shape(x,z)),end=shape(x,top)
  // Above the water the side leads to the edge of the deck, which the view from above gives more closely.
  return z<=water||end<.05?z>=top-.01?deckHalf(x):own:own*(1+(deckHalf(x)/end-1)*((z-Math.max(water,low))/(top-Math.max(water,low)))**1.5)
}
export const waterHalf=x=>x<=0||x>=241.55?0:half(x,water)
/** Limits of the 22 sections, counted from the stern, as written on the plan. */
export const sections=[0,21.5,32,41.9,50.5,60,68.7,77.3,91.3,98.3,112.3,126.2,131.7,145.6,154.6,169.9,178.7,188.2,196.9,202.7,215,224,241.55]
export const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII']
export const sectionAt=x=>roman[Math.max(0,Math.min(21,sections.findIndex(s=>s>x)-1))]
/** Distance of the torpedo bulkhead from the middle line. */
export const torpedo=x=>lineAt([[32,4.5],[46.15,7.25],[64.35,10.15],[81.3,11.8],[98.3,12.45],[112.3,12.6],[134.1,12.5],[150.1,12.15],[174.35,9.5],[192.55,6.05],[202.7,4.2]],x)
/** The figures of the finished drawing. */
export function check(){
  const step=.5,h=water/40
  let plane=0,volume=0,mid=0,beam=0
  for(let x=step/2;x<241.55;x+=step){
    plane+=2*waterHalf(x)*step
    let a=0
    for(let z=h/2;z<water;z+=h){const w=half(x,z);a+=2*w*h;beam=Math.max(beam,2*w)}
    volume+=a*step
    mid=Math.max(mid,a)
  }
  return {length:247.75+3.3,waterline:241.55,beam,plane,block:volume/(241.55*36*water),midship:mid/(36*water),volume}
}
