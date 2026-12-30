// Hull lines and bridge towers of the large warships since about 1920, laid over the lists in pacificClasses.js, atlanticClasses.js and the others.
// All in metres and estimated from photographs, not measured on plans.

/** The masts of American ships until the thirties: a basket of straight tubes that cross each other. Place, foot, top, radius below and above. */
function basket(L,f,foot,top,low,high){
  const struts=[],drums=[],n=14,p=(a,r,y)=>[f-r*Math.cos(a)/L,r*Math.sin(a),y]
  for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI;struts.push([p(a,low,foot),p(Math.min(Math.PI-.01,a+1.35),high,top),.13,.1]);struts.push([p(a,low,foot),p(Math.max(.01,a-1.35),high,top),.13,.1])}
  for(const k of [.33,.66])drums.push([f,0,foot+(top-foot)*k,foot+(top-foot)*k+.18,low+(high-low)*k*1.25-1.1*k*(1-k),low+(high-low)*k*1.25-1.1*k*(1-k)])
  drums.push([f,0,top,top+.35,high+.9,high+.9],[f,0,top+.35,top+1.5,high+.8,high+.8,'open'],[f,0,top+.35,top+3,high-.2,high-.2],[f,0,top+3,top+3.3,high+.2,high+.2])
  return {struts,drums}
}
export const baskets=(c,...list)=>list.reduce((c,[f,foot,top,low=4.4,high=2.2,pole=13])=>{const b=basket(c.L,f,foot,top,low,high);return {...c,struts:[...c.struts||[],...b.struts,[[f,0,top],[f,0,top+pole],.16,.08]],drums:[...c.drums||[],...b.drums],masts:[...c.masts,[f,top+pole,'n',top]],finders:[...c.finders||[],[f,top+3.3,1.6,2.6,0,.9]]}},{...c,masts:[]})

// How far the stem leans forward, and how much the deck rises at the bow and at the stern. Older ships keep the upright stem.
const bows={
  'yorktown essex independence casablanca lexington':[5,1.4,.3],'northampton portland astoria pensacola':[3.6,1.8,.4],'cleveland brooklyn wichita baltimore atlanta':[4.6,1.9,.3],
  'colorado maryland tennessee westvirginia pennsylvania arizona':[3.2,1.5,.3],'northcarolina southdakota':[5.6,1.9,.3],alaska:[6.8,2.2,.4],
  'akagi soryu hiryu ryujo':[5,1.4,.4],'kaga hosho':[3,1.2,.4],'zuikaku shokaku taiho shinano junyo':[6.4,1.6,.4],'zuiho shoho chitose2':[4.6,1.4,.4],
  nagato:[5,1.9,.4],'kirishima ise fuso yamashiro':[3,1.6,.4],'tone mogami mogami44 takao myoko agano':[5.6,2.3,.5],nagara:[3,1.8,.4],
  hood41:[3.4,2.4,1.2],kgv41:[1.8,.9,.4],rodney41:[1.2,1,.3],'renown41 repulse':[2.6,1.8,.7],'suffolk41 norfolk41 dorsetshire41':[3,1.9,.5],belfast:[4.8,2.2,.4],'victorious41 ark41':[4.4,1.4,.4],
  'koenigsberg29 leipzig31 nuernberg35':[3.4,1.7,.4],emden25:[2.2,1.6,.4],zeppelin38:[7,1.6,.4],
  veneto:[6,2.4,.4],richelieu:[5.4,2.1,.4],dunkerque:[4.8,2,.4],'freighter tanker liner30 depot':[2.6,2,.9]
}

// Ornaments on the bow: the chrysanthemum of Japan, or the colour of the shield between gilded scrolls
const crests=[['flower','fuji shikishima mikasa asama izumo yakumo azuma kasuga nisshin kirishima nagato fuso yamashiro ise yamato musashi tone mogami mogami44 takao myoko nagara agano akagi kaga soryu hiryu zuikaku shokaku zuiho shoho chitose2 ryujo hosho junyo taiho shinano'],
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
// French all-forward battleships. Layout and optical bases follow the class
// descriptions in Jordan & Dumas, French Battleships 1922–1956. Jean Bart's
// post-war fit follows the 1946–56 rangefinder list in Navires & Histoire
// HS 29. Platform outlines, elevations and radar frames are estimates.
export function frenchTower(c,name){
  const bart=name==='jeanbart',strasbourg=name==='strasbourg',large=bart||name==='richelieu'
  const {L}=c,at=large?.449:.446,foot=large?16.2:15.8,top=bart?33.6:large?31.8:30.3
  const {p,f,room,drum}=parts(L,at)
  // Traverse drums and optics form one stack, largest at the bottom.
  function stack(station,base,lengths){
    let y=base
    for(const span of lengths){
      const r=span>10?2.45:span>=8?2.05:1.72,h=span>10?2.81:2.28
      p.drums.push([station,0,y,y+.38,r+.21,r+.21])
      p.finders.push([station,y+.38,h-.38,span/2,0,r])
      p.struts.push([[station,span/2-.27,y+h*.64],[station,span/2,y+h*.64],.38,.38])
      y+=h
    }
    return y
  }
  const lamp=(station,z,y)=>p.lamps.push([station,z,y],[station,-z,y])
  const yard=(station,y,w)=>p.struts.push([[station,0,y],[station,w,y],.135,.083],[[station,0,y+1.6],[station,w*.88,y],.061])
  const screen=(station,y,w,h)=>{
    for(let i=0;i<4;i++)p.struts.push([[station,0,y+i*h/3],[station,w,y+i*h/3],.084])
    for(let i=1;i<=5;i++)p.struts.push([[station,i*w/5,y],[station,i*w/5,y+h],.065])
    p.struts.push([[station,0,y],[station,w,y+h],.076])
  }
  // Armoured block ahead of the tower, with a projecting command position
  // and a recessed, glazed navigation bridge above the lower wings.
  const forward=(at-.424)*L
  room(foot,3.03,large?17:15,large?12.4:11.5,undefined,1.52)
  drum(forward,0,foot,4.91,large?3.23:2.91)
  room(foot+3,.92,14,large?19.1:17.3,'open',1.45)
  room(foot+3.1,1.17,11.44,11.03,undefined,1.42)
  room(foot+4.27,1.04,11.7,11.37,'glass',1.49)
  room(foot+5.31,.91,12.76,bart?20.5:17.5,'open',1.49)
  for(const x of [-1.34,4.07])p.struts.push([[f(x),4.3,foot+.92],[f(x),8.06,foot+3],.17])
  drum(2.94,7.23,foot+5.33,.24,.81)
  p.finders.push([f(2.94),foot+5.48,1.27,bart?2:large?1.5:.5,7.23,.735])
  // A faceted tower, stepped signal balconies and a high observation post.
  // Strasbourg carried a second enclosed forward bridge with a higher gallery.
  const levels=bart?[[5.42,14.7,16],[8.46,12.7,15.2],[11.52,10.4,12.8],[14.5,8.3,11.1]]:
    strasbourg?[[5.42,12.42,14.1],[8.54,10.6,15.2],[11.4,7.55,10.1]]:
    [[5.42,10.1,14.4],[8.54,8.86,12.24],[11.4,7.55,10.1]]
  for(let i=0;i<levels.length;i++){
    const [rise,l,w]=levels[i],y=foot+rise,h=(i+1<levels.length?foot+levels[i+1][0]:top)-y
    const front=i===0||bart&&i===2||strasbourg&&i===1,shift=strasbourg&&i<2?1.27:i===0?.34:-.26
    room(y,h-(front?1.16:.15),l,w-3.3,undefined,shift)
    if(front)room(y+h-1.16,1.01,l+.13,w-3.08,'glass',shift)
    room(y+h-.15,.97,l+.87,w,'open',shift)
    if(i===(strasbourg?1:0))lamp(f(-1.51),w/2-1.18,y+h+.66)
    if(i===1)yard(f(-l/2),y+1.62,large?10.3:9.35)
  }
  const crown=stack(at,top,bart?[14]:large?[14,8,6]:[strasbourg?12:14,6,5])
  // The main mast and its exhaust are separate on the smaller pair.
  // On the larger ships the uptake turns aft behind the director column.
  const rear=large?.632:.627,uptake=large?.582:.547,tip=large?.612:uptake
  const after=parts(L,rear),aftHeight=large?23.5:26.3
  after.room(foot,aftHeight-foot-.25,large?9:10.45,8.15)
  after.room(aftHeight-.25,1.03,large?10:11.5,10.9,'open')
  p.forms.push(...after.p.forms)
  stack(rear,aftHeight,large?[8]:[8,6])
  if(!large||bart)p.finders.push([rear,aftHeight+.12,1.2,bart?2:.5,4.28,.701])
  const mast=large?.562:.602,peak=bart?47:large?42:40
  if(large){
    const mack=parts(L,mast)
    mack.room(foot,5.08,14.7,10.55,undefined,-3.16)
    mack.room(foot+5.08,3.62,9.41,8.56,undefined,-1.34)
    mack.room(foot+8.7,1.05,9.98,12.56,'open',-1.34)
    p.forms.push(...mack.p.forms)
    p.drums.push([mast,0,foot+8.7,29.3,3.43,3.09],[mast,0,29.3,30.23,4.11,4.11,'open'])
    stack(mast,29.44,[bart?8:6])
    lamp(mast,5.09,foot+9.62)
  }else{
    const casing=parts(L,uptake)
    casing.room(foot,2.28,11.7,8.2)
    casing.room(foot+2.28,.97,12.3,10.6,'open')
    p.forms.push(...casing.p.forms)
    lamp(uptake,4.42,foot+3.22)
  }
  const fore=at+(bart?6.28:4.7)/L,high=bart?49:crown+2.12
  const mastAt=large?mast-.013:mast
  for(const [station,base,height] of [[fore,foot+5.38,high],[mastAt,large?foot+8.52:foot,peak]]){
    p.drums.push([station,0,base,height,.262,.262])
    p.struts.push([[station+.009,2.4,base],[station,0,height-5],.182,.1])
    yard(station,height-2.85,bart?7.46:6.25)
    yard(station,height-5.73,bart?9.27:8.21)
  }
  if(bart){
    // Jean Bart as completed, with radar above the single forward optical
    // director and high search aerials on the masts.
    p.drums.push([at,0,crown,crown+1.45,.521,.521])
    screen(at,crown+1.17,2.35,1.48)
    screen(fore,high-1.51,3.12,1.47)
    screen(mastAt,peak-2.34,4.28,2.23)
  }
  const funnels=large?[[tip,9.2,6.9,30.7,0,(tip-uptake)*L]]:[[tip,8.75,6.14,27.72]]
  const caps=large?[]:[[tip,4.53,3.22,27.42,29.68,1.02]]
  return {...c,...p,bridge:undefined,funnels,caps,masts:[[fore,high,'n',top],[mastAt,peak,'n',aftHeight]]}
}

const towers={
  // Pagodas on the legs of the old tripod mast, with the great range-finder on top
  kirishima:c=>storeys(c.L,{at:.335,foot:12.4,top:37.5,n:9,l:11,w:10.4,arm:4.4,legs:1}),
  nagato:c=>storeys(c.L,{at:.375,foot:12.4,top:40,n:10,l:12,w:11.6,arm:5,legs:1}),
  'fuso yamashiro':c=>storeys(c.L,{at:.355,foot:12.4,top:43,n:11,l:9.6,w:10,left:.72,arm:4.2,legs:1}),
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
  'tennessee westvirginia':c=>storeys(c.L,{at:.469,foot:13.7,top:29.1,n:6,l:10,w:8,left:.62,over:1,arm:3.4}),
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
  for(const name of ['richelieu','dunkerque'])steel[name]=frenchTower(steel[name],name)
  for(const [name,c] of Object.entries(steel))if(c.flight)steel[name]=carrier(c)
}
