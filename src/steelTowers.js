// Hull lines and bridge towers of the large warships since about 1920, laid over the lists in pacificClasses.js, atlanticClasses.js and the others.
// All in metres and estimated from photographs, not measured on plans.

// How far the stem leans forward, and how much the deck rises at the bow and at the stern. Older ships keep the upright stem.
const bows={
  'yorktown essex independence casablanca lexington':[5,1.4,.3],'northampton portland astoria pensacola':[3.6,1.8,.4],'cleveland brooklyn wichita baltimore atlanta':[4.6,1.9,.3],
  'colorado tennessee pennsylvania arizona':[3.2,1.5,.3],'northcarolina southdakota':[5.6,1.9,.3],alaska:[6.8,2.2,.4],
  'akagi soryu hiryu ryujo':[5,1.4,.4],'kaga hosho':[3,1.2,.4],'zuikaku shokaku taiho shinano junyo':[6.4,1.6,.4],'zuiho shoho chitose2':[4.6,1.4,.4],
  nagato:[5,1.9,.4],'kirishima ise fuso':[3,1.6,.4],'tone mogami mogami44 takao myoko agano':[5.6,2.3,.5],nagara:[3,1.8,.4],
  hood41:[3.4,2.4,1.2],kgv41:[1.8,.9,.4],rodney41:[1.2,1,.3],'renown41 repulse':[2.6,1.8,.7],'suffolk41 norfolk41 dorsetshire41':[3,1.9,.5],belfast:[4.8,2.2,.4],'victorious41 ark41':[4.4,1.4,.4],
  'koenigsberg29 leipzig31 nuernberg35':[3.4,1.7,.4],emden25:[2.2,1.6,.4],zeppelin38:[7,1.6,.4],
  veneto:[6,2.4,.4],richelieu:[5.4,2.1,.4],dunkerque:[4.8,2,.4],'freighter tanker liner30 depot':[2.6,2,.9]
}

// Ornaments on the bow: the chrysanthemum of Japan, or the colour of the shield between gilded scrolls
const crests=[['flower','fuji shikishima mikasa asama izumo yakumo azuma kasuga nisshin kirishima nagato fuso ise yamato musashi tone mogami mogami44 takao myoko nagara agano akagi kaga soryu hiryu zuikaku shokaku zuiho shoho chitose2 ryujo hosho junyo taiho shinano'],
  [[.02,.035,.16],'olympia maine'],[[.5,.4,.1],'borodino oslyabya petropavlovsk potemkin varyag aurora oleg svetlana tsesarevich retvizan andrei gangut mariya rurik09 bayan askold rossiya gromoboi'],
  [[.6,.6,.57],'braunschweig deutschland nassau helgoland kaiser konig tann moltke seydlitz derfflinger hindenburg scharnhorst blucher emden08'],[[.3,.012,.012],'viribus nielsjuel'],[[.015,.05,.2],'averof']]

/** Parts of a tower for a ship of this length. at: place of its middle, foot and top: heights. The parts are fields of a class, see src/steelShip.js. */
function parts(L,at){
  const p={forms:[],drums:[],finders:[],struts:[],lamps:[]},f=x=>at-x/L
  // A room or platform l long and w wide with cut corners, its middle x metres before that of the tower
  const room=(y,h,l,w,how,x=0,cut=Math.min(l,w)*.24)=>p.forms.push([y,h,[[f(x-l/2),w/2-cut],[f(x-l/2+cut),w/2],[f(x+l/2-cut),w/2],[f(x+l/2),w/2-cut]],how])
  const drum=(x,z,y,h,r,how)=>p.drums.push([f(x),z,y,y+h,r,r,how])
  /** A director with its range-finder: arm is half its length. */
  const director=(y,arm,x=0,h=2.3)=>{drum(x,0,y,h*.45,1.25);p.finders.push([f(x),y+h*.4,h*.75,arm])}
  return {p,f,room,drum,director}
}
/** Storeys with platforms between them, as on the ships of Japan and Britain. n storeys, l and w at the foot, the share left at the top, over: how far a platform stands out. */
export function storeys(L,{at,foot,top,n,l,w,left=.6,over=1.3,arm=3,glass=2,legs}){
  const {p,room,drum,director}=parts(L,at),h=(top-foot)/n
  for(let i=0;i<n;i++){
    const y=foot+i*h,k=1-(1-left)*i/(n-1),a=l*k,b=w*k,shift=(l-a)*.12*(i%2?1:-.4)
    if(i%glass===glass-1){room(y,h*.34,a,b,undefined,shift);room(y+h*.34,h*.4,a+.15,b+.15,'glass',shift);room(y+h*.74,h*.26,a,b,undefined,shift)}else room(y,h,a,b,undefined,shift)
    const wide=i===n-1?over*.5:over*(i%2?1:.72)
    room(y+h-.1,1.05,a+wide*1.7,b+wide*2,'open',shift+(i%2?.3:-.5))
    if(over>.8&&i<n-1)for(const x of [a*.32,-a*.2])drum(shift+x,b/2+wide*.55,y+h,1.35,.36)
    if(i===n-2&&w>8)p.lamps.push([at+a*.3/L,b/2+wide*.5,y+h+.9],[at+a*.3/L,-b/2-wide*.5,y+h+.9])
  }
  if(legs)p.struts.push([[at+l*.95/L,w*.5,foot-3],[at+l*.32/L,w*left*.3,top-h],.5,.36])
  director(top+.1,arm)
  drum(-l*left*.3,0,top,1.6,.7)
  return p
}
/** A round tower with platforms: the fast battleships of the United States, and those of Italy and France with their directors one above the other. */
export function round(L,{at,foot,top,r,decks,house=[13,11],arms,radar}){
  const {p,room,drum,director}=parts(L,at),[l,w]=house
  room(foot,2.6,l,w);room(foot+2.6,1,l*.9,w*.92);room(foot+3.6,1.05,l*.9+.12,w*.92+.12,'glass');room(foot+4.65,.5,l*.9,w*.92);room(foot+5.05,1.05,l,w+2.6,'open')
  drum(l*.32,0,foot,6.4,2.1) // conning tower
  drum(-.6,0,foot,top-foot,r)
  decks.forEach((y,i)=>{const q=r+1.7-i*.25;drum(-.6,0,y,1.05,q,'open');drum(-.6,q*.72,y+.1,1.4,.34);if(i%2)drum(-.6,0,y-2.4,2.3,r+.5)})
  let y=top
  arms.forEach((arm,i)=>{director(y,arm,-.6,2.5-i*.2);y+=2.5-i*.25})
  if(radar){p.struts.push([[at+.6/L,0,y-.6],[at+.6/L,0,y+3.2],.16]);room(y+.4,2.2,.3,4,undefined,.2,.02)}
  return p
}
const towers={
  // Pagodas on the legs of the old tripod mast, with the great range-finder on top
  kirishima:c=>storeys(c.L,{at:.335,foot:12.4,top:37.5,n:9,l:11,w:10.4,arm:4.4,legs:1}),
  nagato:c=>storeys(c.L,{at:.375,foot:12.4,top:40,n:10,l:12,w:11.6,arm:5,legs:1}),
  fuso:c=>storeys(c.L,{at:.29,foot:12.4,top:43,n:11,l:9.6,w:10,left:.72,arm:4.2,legs:1}),
  ise:c=>storeys(c.L,{at:.31,foot:12.4,top:39.5,n:9,l:10.6,w:10.6,arm:4.6,legs:1}),
  takao:c=>storeys(c.L,{at:.342,foot:11.6,top:27,n:6,l:17,w:13.4,left:.66,over:1,arm:3.2}),
  myoko:c=>storeys(c.L,{at:.352,foot:11.6,top:25.4,n:5,l:12.6,w:10.6,left:.68,over:1,arm:3.2}),
  'mogami mogami44':c=>storeys(c.L,{at:.35,foot:11.6,top:24,n:5,l:11.4,w:9.6,left:.68,over:1,arm:3.2}),
  tone:c=>storeys(c.L,{at:.378,foot:11.8,top:24.6,n:5,l:11,w:9,left:.7,over:1,arm:3.2}),
  agano:c=>storeys(c.L,{at:.332,foot:11.6,top:21.4,n:4,l:10.4,w:7.6,left:.7,over:.9,arm:2.6}),
  // The block of the King George V, the tower of the Nelson class
  kgv41:c=>storeys(c.L,{at:.36,foot:12,top:28,n:5,l:14.5,w:13,left:.82,over:.7,arm:2.4}),
  rodney41:c=>storeys(c.L,{at:.5,foot:12.6,top:33,n:7,l:13.4,w:13.4,left:.62,over:.8,arm:2.4}),
  'northcarolina southdakota':c=>round(c.L,{at:.395,foot:16.4,top:35,r:2.3,decks:[25,28.6,32],arms:[4],radar:1}),
  alaska:c=>round(c.L,{at:.4,foot:16.8,top:34,r:2.1,decks:[24.6,28,31.2],arms:[4],radar:1}),
  veneto:c=>round(c.L,{at:.375,foot:13.6,top:32,r:3.3,decks:[21,24.4,27.6,30.6],house:[15,13],arms:[3.6,2.6]}),
  richelieu:c=>round(c.L,{at:.4,foot:13,top:29,r:3.4,decks:[19.6,22.8,26,28.6],house:[14,14],arms:[6.8,4,2.8]}),
  hood41:c=>storeys(c.L,{at:.352,foot:12.8,top:26,n:5,l:13,w:12,left:.72,over:.9,arm:2.6}),
  belfast:c=>storeys(c.L,{at:.33,foot:12.4,top:23.6,n:4,l:12,w:11,left:.78,over:.6,arm:2.2}),
  'norfolk41 dorsetshire41 suffolk41':c=>storeys(c.L,{at:.315,foot:13,top:23.4,n:4,l:11,w:10,left:.76,over:.6,arm:2}),
  exeter:c=>storeys(c.L,{at:.318,foot:12.2,top:22,n:4,l:9.6,w:9,left:.78,over:.6,arm:1.9}),
  ajax:c=>storeys(c.L,{at:.302,foot:11.6,top:21,n:4,l:9.4,w:8.6,left:.78,over:.6,arm:1.9}),
  'cleveland baltimore':c=>storeys(c.L,{at:.36,foot:12.4,top:24,n:4,l:12,w:9.6,left:.7,over:.9,arm:2}),
  'brooklyn wichita':c=>storeys(c.L,{at:.34,foot:12.2,top:23,n:4,l:11.4,w:9.6,left:.72,over:.9,arm:2}),
  atlanta:c=>storeys(c.L,{at:.318,foot:14.6,top:23,n:3,l:9.6,w:8,left:.75,over:.8,arm:1.8}),
  nuernberg35:c=>storeys(c.L,{at:.33,foot:11,top:21.6,n:4,l:10.4,w:8.6,left:.7,over:.9,arm:2.4}),
  renown41:c=>storeys(c.L,{at:.337,foot:13,top:29,n:5,l:14,w:13,left:.8,over:.8,arm:2.6}),
  tennessee:c=>storeys(c.L,{at:.375,foot:15.8,top:31,n:5,l:12,w:10,left:.62,over:1,arm:3.4}),
  dunkerque:c=>round(c.L,{at:.4,foot:13,top:28,r:3.2,decks:[19.4,22.4,25.4,27.6],house:[13,13],arms:[6,3.6,2.6]})
}
// Islands of the carriers: place, foot, top, storeys, length, width, half the length of the range-finder
const islands={
  yorktown:[.408,20.4,31,4,15,6.4,2],essex:[.425,21.3,32,4,16,7,2.2],lexington:[.437,22.4,33,4,13,7.6,2.4],
  victorious41:[.44,21.2,32,4,15,6.6,1.8],ark41:[.457,22.4,33.4,4,14,6.2,1.8],zeppelin38:[.422,22.6,33,4,15,6.6,2.6],
  akagi:[.438,19.4,28.4,4,8.4,5,1.6],kaga:[.316,20.6,30,4,8.4,4.8,1.6],soryu:[.367,16.6,26,4,8,4.8,1.6],hiryu:[.502,17.2,26.6,4,8.2,5,1.6],'zuikaku shokaku':[.35,17.6,27.4,4,9.4,5,1.7],
  junyo:[.45,22,32,4,12,5.6,1.8],taiho:[.45,22.2,33,4,14,6.2,2],shinano:[.45,22.8,34,4,14,6.6,2],
  independence:[.335,15.8,24,3,7,3.4,.9],casablanca:[.285,13.6,22,3,7.4,3.8,.9]
}
/** Guns beside the flight deck on platforms of their own, light ones along the galleries between them, and the doors of the hangar. */
export function carrier(c){
  const {wide,high,us,from,to}=c.flight,w=wide/2,tubs=[],beside=(f,z)=>f<from+.08||f>to-.05?z*.9:z
  const guns=c.guns.map(g=>{
    const [f,z,y,...more]=g
    if(Math.abs(z)<w*.4||y>=high-.2||y<high-6.5)return g
    const big=/^(u5|j5a|b45|j8s)$/.test(g[4]),at=Math.sign(z)*(w+(big?1.9:1.4)),floor=g[4]==='j8s'?y:high-(big?2.9:2.2)
    if(g[4]==='j8s')return g
    tubs.push([f,at,floor,big?3.2:2]);return [f,at,floor,...more]
  })
  for(let f=from+.09;f<to-.05;f+=us?.052:.075)for(const s of [1,-1]){
    if([...tubs,...guns].some(t=>Math.sign(t[1])===s&&Math.abs(t[0]-f)*c.L<7)||c.flight.trunks?.some(t=>s===Math.sign(t[2])&&Math.abs(t[0]-f)*c.L<9))continue
    const z=beside(f,s*(w+1.1));tubs.push([f,z,high-2,1.35]);guns.push([f,z,high-2,s*90,us?'m20':'a25'])
  }
  return {...c,guns,tubs,doors:c.open&&[c.flight.hangar[0]+.05,c.flight.hangar[1]-.05]}
}
for(const [names,[at,foot,top,n,l,w,arm]] of Object.entries(islands))towers[names]=c=>storeys(c.L,{at,foot,top,n,l,w,left:.84,over:.7,arm})
/** A class with its bridge tower p, which takes the place of the plain blocks above its foot. Tall houses further aft become towers too. */
export function withTower(c,p){
  const foot=Math.min(...p.forms.map(f=>f[0])),at=p.finders[0][0]
  const far=c.houses.filter(([a,b])=>Math.abs((a+b)/2-at)*c.L>16),tall=c.flight?[]:far.filter(([,,w,,h])=>h>5.5&&w<13)
  for(const [a,b,w,y,h] of tall)for(const [key,list] of Object.entries(storeys(c.L,{at:(a+b)/2,foot:y,top:y+h,n:Math.max(2,Math.round(h/2.8)),l:(b-a)*c.L,w,left:.82,over:.6,arm:1.9})))p[key].push(...list)
  return {...c,...Object.fromEntries(Object.entries(p).map(([key,list])=>[key,[...c[key]||[],...list]])),houses:c.houses.filter(h=>!tall.includes(h)&&(h[3]<foot-.2||far.includes(h))),bridge:[at,foot,0]}
}
/** Gives the classes in the list their bows and towers. */
export function refit(steel){
  for(const [names,[clipper,...rise]] of Object.entries(bows))for(const name of names.split(' '))steel[name]={...steel[name],clipper,rise}
  for(const [crest,names] of crests)for(const name of names.split(' '))if(steel[name])steel[name]={...steel[name],crest}
  for(const [names,tower] of Object.entries(towers))for(const name of names.split(' ')){
    const c=steel[name];if(!c)throw Error('No class '+name)
    steel[name]=withTower(c,tower(c))
  }
  for(const [name,c] of Object.entries(steel))if(c.flight)steel[name]=carrier(c)
}
