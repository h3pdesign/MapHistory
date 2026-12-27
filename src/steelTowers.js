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
function storeys(L,{at,foot,top,n,l,w,left=.6,over=1.3,arm=3,glass=2,legs}){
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
function round(L,{at,foot,top,r,decks,house=[13,11],arms,radar}){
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
  dunkerque:c=>round(c.L,{at:.4,foot:13,top:28,r:3.2,decks:[19.4,22.4,25.4,27.6],house:[13,13],arms:[6,3.6,2.6]})
}
/** Gives the classes in the list their bows and towers. */
export function refit(steel){
  for(const [names,[clipper,...rise]] of Object.entries(bows))for(const name of names.split(' '))steel[name]={...steel[name],clipper,rise}
  for(const [names,tower] of Object.entries(towers))for(const name of names.split(' ')){
    const c=steel[name],p=tower(c),foot=Math.min(...p.forms.map(f=>f[0])),at=p.finders[0][0]
    // The tower takes the place of the plain blocks above its foot.
    steel[name]={...c,...Object.fromEntries(Object.entries(p).map(([key,list])=>[key,[...c[key]||[],...list]])),houses:c.houses.filter(([a,b,,y])=>y<foot-.2||Math.abs((a+b)/2-at)*c.L>16),bridge:[at,foot,0]}
  }
}
