import {brace} from './archery.js'
import {named} from '../partMarks.js'
weapon=named('weapon',weapon)

// Swords, spears, bows and firearms of the soldiers. Each is drawn lying along x with the first hand at the origin; sizes in metres.
const steel=['#aeb4b8','metal'],bronze=['#b98a43','metal'],brass=['#d0a545','metal'],gun=['#3c4145','metal'],walnut=['#5a3822','wood'],ash=['#9a7447','wood'],black=['#1b1b1d','leather'],hide=['#6d4526','leather'],white=['#e9e5da','cloth'],dark=['#0b0b0c','rubber']

/** A blade with a ridge or a fuller, along x: rows of [place, half width, height of the middle line]. */
export const blade=(k,rows,thick,look=steel)=>k.loft(rows.map(([x,w,y=0])=>[[x,y+w,0],[x,y+w*.25,thick],[x,y-w*.25,thick],[x,y-w,0],[x,y-w*.25,-thick],[x,y+w*.25,-thick]]),look)
/** An arrow or a bolt with its nock at a place, flying off when it is shot. Gives the number of its part. */
export function arrow(k,at,way,long){
  const {bar}=k,vane=long?[[.02,.004],[.04,.017],[.1,.014],[.125,.004]]:[[.005,.003],[.015,.013],[.075,.013],[.095,.004]],l=long||.34,r=long?.0042:.0055
  k.frame(at,way,[0,1,0],()=>k.darts('arrow',()=>{bar([0,0,0],[l,0,0],r,ash,r,8);blade(k,[[l,.004],[l+.02,.011],[l+.065,.0005]],.006);for(let i=0;i<3;i++){const a=i*2.094+(long?0:Math.PI/2);k.loft([-.0008,.0008].map(d=>vane.map(([x,q])=>[x,q*Math.cos(a)-d*Math.sin(a),q*Math.sin(a)+d*Math.cos(a)])),white)}},false))
}
/** The point of a spear on its socket, from x on. */
export const point=(k,x,long,wide,look=steel)=>{k.bar([x-.07,0,0],[x+.02,0,0],wide*.42,look,wide*.3,10);blade(k,[[x,wide*.25],[x+long*.12,wide*.6],[x+long*.32,wide],[x+long*.6,wide*.72],[x+long*.86,wide*.3],[x+long,.0008]],wide*.24,look)}


const slice=(x,y,h,w,n=12,p=.75)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return [x,y+h*Math.sign(s)*Math.abs(s)**p,w*Math.sign(c)*Math.abs(c)**p]})
/**
 * Firearms with a wooden stock. long: whole length, butt: from the wrist back, cal: calibre, fore: where the stock ends, as a part of the barrel, bands: places on the
 * barrel in metres, bayonet: [length, kind], flint or match: the lock, mag: [place, length, depth, slant] of the magazine, bolt: straight, down, pull or auto, guard: where the upper wood ends.
 */
const trench=[['#5a3822','wood'],['#6b4427','wood'],['#6f5136','wood']],arms={
  charleville:{long:1.515,cal:.0175,flint:true,barrel:steel,fittings:steel,bands:[.36,.68,1.0],fore:.95,bayonet:[.4,'socket']},
  guard:{long:1.515,cal:.0175,flint:true,barrel:steel,fittings:brass,bands:[.36,.68,1.0],fore:.95,bayonet:[.4,'socket']},
  bess:{long:1.49,cal:.019,flint:true,barrel:steel,fittings:brass,bands:[],pipes:[.38,.66,.94],fore:.91,bayonet:[.43,'socket']},
  potsdam:{long:1.51,cal:.0185,flint:true,barrel:steel,fittings:brass,bands:[],pipes:[.36,.66,.94],fore:.92,bayonet:[.42,'socket'],wood:['#4b2d1c','wood']},
  matchlock:{long:1.57,cal:.018,match:true,barrel:gun,fittings:steel,bands:[],pipes:[.4,.8],fore:.94,wood:['#6b4a2b','wood']},
  janissary:{long:1.5,cal:.016,match:true,barrel:steel,fittings:brass,bands:[.35,.6,.85],fore:.95,wood:['#6b3a22','wood']},
  arquebus:{long:1.0,butt:.32,cal:.016,flint:true,barrel:gun,fittings:steel,bands:[],pipes:[.4],fore:.95,wood:['#6b4a2b','wood']},
  carolus:{long:1.55,cal:.02,flint:true,barrel:gun,fittings:brass,bands:[],pipes:[.4,.75],fore:.92,bayonet:[.42,'socket']},
  springfield61:{long:1.42,cal:.0147,cap:true,barrel:steel,fittings:steel,bands:[.3,.55,.8],fore:.94,bayonet:[.46,'socket']},
  enfield53:{long:1.4,cal:.01466,cap:true,barrel:gun,fittings:brass,bands:[.28,.53,.78],fore:.94},
  sharps:{long:.99,butt:.35,cal:.0137,cap:true,barrel:gun,fittings:steel,bands:[.32],fore:.55},
  tapriffel:{long:1.4,cal:.0167,cap:true,barrel:steel,fittings:brass,bands:[.32,.68],fore:.94,bayonet:[.46,'socket']},
  dreyse:{long:1.42,cal:.0154,wood:['#6b4427','wood'],barrel:steel,fittings:brass,bands:[.3,.55,.78],fore:.93,bolt:'straight',bayonet:[.46,'socket']},
  tanegashima:{long:1.3,butt:.24,cal:.012,match:true,barrel:gun,fittings:brass,bands:[],pipes:[.4,.75],fore:.97,wood:['#5a2c1a','wood']},
  martini:{long:1.245,cal:.01143,barrel:gun,fittings:steel,bands:[.4,.68],fore:.86,bolt:'lever',bayonet:[.55,'socket']},
  chassepot:{long:1.295,cal:.011,barrel:steel,fittings:steel,bands:[.45,.74],fore:.88,bolt:'straight',bayonet:[.57,'brass']},
  mauser95:{long:1.235,cal:.007,wood:['#6b4427','wood'],bands:[.42,.72],fore:.86,guard:.4,bolt:'straight',sight:'lange'},
  baker:{long:1.162,cal:.0159,flint:true,barrel:gun,fittings:brass,bands:[],pipes:[.32,.55],fore:.97,bayonet:[.58,'brass'],patchbox:true},
  gewehr98:{long:1.25,cal:.0079,wood:trench[0],bands:[.45,.74],fore:.86,guard:.5,bolt:'straight',sight:'lange',bayonet:[.5,'sword']},
  k98:{long:1.11,cal:.0079,wood:trench[1],bands:[.36,.52],fore:.8,guard:.42,bolt:'down',side:true},
  lebel:{long:1.303,cal:.008,wood:trench[1],bands:[.45,.72],fore:.87,receiver:true,bolt:'straight',bayonet:[.52,'needle']},
  berthier:{long:1.303,cal:.008,wood:trench[1],bands:[.45,.72],fore:.87,guard:.45,bolt:'down',mag:[.07,.09,.012,0],bayonet:[.52,'needle']},
  enfield:{long:1.133,cal:.0077,wood:trench[1],bands:[.42],fore:.99,guard:.99,snub:true,bolt:'rear',mag:[.075,.085,.052,.08],bayonet:[.43,'sword']},
  enfield4:{long:1.129,cal:.0077,wood:trench[2],bands:[.42,.6],fore:.88,guard:.86,bolt:'rear',mag:[.075,.085,.052,.08]},
  springfield:{long:1.1,cal:.00762,wood:trench[0],bands:[.36,.55],fore:.86,guard:.58,bolt:'down',bayonet:[.4,'sword']},
  garand:{long:1.1,cal:.00762,wood:trench[0],bands:[.36,.6],fore:.76,guard:.76,gas:true,bolt:'auto'},
  carbine30:{long:.904,butt:.33,cal:.00762,wood:trench[0],bands:[.4],fore:.62,guard:.6,bolt:'auto',mag:[.09,.035,.085,0]},
  carcano:{long:1.285,cal:.0065,wood:trench[2],bands:[.45,.78],fore:.9,guard:.5,bolt:'straight',mag:[.07,.08,.034,.05],bayonet:[.3,'sword']},
  moschetto:{long:.92,butt:.34,cal:.0065,wood:trench[2],bands:[.3],fore:.62,bolt:'down',mag:[.07,.08,.034,.05],bayonet:[.36,'folded']},
  mannlicher:{long:1.272,cal:.008,wood:trench[1],bands:[.45,.72],fore:.86,guard:.45,bolt:'pull',mag:[.06,.095,.045,.1],bayonet:[.25,'sword']},
  mosin:{long:1.306,cal:.00762,wood:trench[2],bands:[.45,.7],fore:.88,guard:.84,bolt:'straight',mag:[.09,.055,.06,.12],bayonet:[.43,'spike']},
  mauser1903:{long:1.24,cal:.0077,wood:trench[0],bands:[.45,.74],fore:.86,guard:.52,bolt:'straight',bayonet:[.5,'sword']},
  chiang:{long:1.11,cal:.0079,wood:trench[2],bands:[.36,.55],fore:.84,guard:.45,bolt:'down',bayonet:[.4,'sword']},
  arisaka:{long:1.276,cal:.0065,wood:['#7a4c2a','wood'],bands:[.48,.74],fore:.9,guard:.5,cover:true,bolt:'straight',bayonet:[.4,'hook']}
}
function firearm(k,o,sling){
  const {loft,bar,tube,box,ball,ring,turned,pad}=k,{long,butt=o.flint||o.match||o.cap?.4:.37,cal,wood=walnut}=o,end=long-butt,fore=end*o.fore,old=o.flint||o.match||o.cap,fit=o.fittings||gun,barrel=o.barrel||gun,Y=.0135,r=old?.0125:.0098
  const deep=old?.064:.06
  loft([slice(-butt,-.05,deep,.0205),slice(-butt+.06,-.044,deep*.9,.0225),slice(-butt*.6,-.029,.042,.0205),slice(-butt*.3,-.011,.026,.0175),slice(-.05,-.003,.0185,.0165),slice(.02,-.004,.0215,.0185),slice(.1,-.005,.0235,.021),slice(.2,-.004,.0215,.0195),slice(.3,-.002,.018,.0175),slice(fore*.75,0,.0155,.016),slice(fore,.002,.0125,.0135)],wood,{smooth:true})
  loft([slice(-butt-.004,-.05,deep+.0005,.021),slice(-butt+.004,-.05,deep+.0005,.0212)],old?fit:steel)
  if(old)tube([[-butt+.004,.012,0],[-butt+.05,.006,0]],[[.009,.003],[.004,.002]],fit,{n:5,steps:2})
  // Barrel: thick at the breech
  turned([[.03,0],[.03,r*1.32],[old?.16:.1,r*1.25],[old?.3:.18,r],[end,r*.86],[end,cal*.5],[end-.012,cal*.5],[end-.012,0]],barrel,{centre:[0,Y,0],n:14});bar([end-.0125,Y,0],[end-.0115,Y,0],cal*.5,dark,cal*.5,8)
  if(o.guard)loft([slice(.17,.013,.0165,.0165,10,1),slice(.23,.013,.0175,.017,10,1),slice(end*o.guard*.8,.012,.0148,.0152,10,1),slice(end*o.guard,.012,.0132,.0138,10,1)],wood,{smooth:true})
  for(const x of o.bands||[])if(x<end-.02){loft([slice(x-.009,.004,.0225-x*.003,.02-x*.003,12,1),slice(x+.009,.004,.0222-x*.003,.0197-x*.003,12,1)],fit);if(!old)bar([x,-.002,.0165],[x,-.002,.0205],.0035,steel,.0035,6)}
  if(o.pipes)for(const x of o.pipes)bar([x-.018,-.016,0],[x+.018,-.0155,0],.006,fit,.006,8)
  // Trigger and its guard, drawn out to the front on old arms
  tube([[-.06,-.018,0],[-.032,-.028,0],[-.012,-.046,0],[.022,-.047,0],[.045,-.026,0],...old?[[.1,-.027,0]]:[]],Array(old?6:5).fill([.0055,.0018]),fit,{n:5,steps:3});tube([[.008,-.018,0],[.004,-.03,0],[.01,-.04,0]],[.0028,.0024,.002],gun,{n:4,steps:2})
  if(old){
    // Lock on the right: plate, cock with its flint, pan and steel
    loft([[-.052,.004],[-.03,.0105],[.03,.013],[.085,.011],[.1,.004]].flatMap(([x,h],i,l)=>i<l.length?[[[x,-h+.001,.0165],[x,-h+.001,.0222],[x,h+.001,.0222],[x,h+.001,.0165]]]:[]),steel)
    if(o.match){tube([[-.02,.004,.025],[-.012,.03,.027],[.02,.045,.026],[.052,.036,.022]],[.004,.004,.004,.003],steel,{n:6});tube([[.05,.04,.023],[.02,.055,.03],[-.05,.02,.045],[-.08,-.06,.04]],[.003,.003,.003,.003],['#b9a988','cloth'],{n:5})}
    else{tube([[.018,.004,.025],[.008,.024,.026],[.02,.044,.025],[.036,.042,.024]],[[.0065,.004],[.005,.004],[.005,.004],[.007,.004]],steel,{n:7});if(o.cap)ball([.036,.03,.022],[.007,.007,.006],steel,{n:8});else{for(const y of [.036,.047])box([.043,y,.024],[.02,.0032,.013],steel,[0,0,-.12]);box([.052,.0415,.024],[.016,.006,.01],['#5d564b','iron']);bar([.043,.03,.024],[.043,.058,.024],.0022,steel,.0022,6);tube([[.083,.014,.024],[.074,.028,.024],[.077,.045,.0235]],[[.009,.0025],[.009,.0025],[.007,.002]],steel,{n:6,steps:3,across:[0,0,1]});tube([[.095,-.002,.0235],[.075,-.004,.0245],[.06,.002,.0235]],[.0022,.0026,.002],steel,{n:5})}}
    tube([[.055,.011,.026],[.07,.007,.029],[.088,.011,.026]],[[.006,.003],[.009,.004],[.006,.003]],fit,{n:7,steps:2})
    for(const x of [-.03,.06])ball([x,0,-.0185],[.006,.006,.002],fit,{n:7});loft([[-.035,.0015],[.05,.0015]].map(([x,h])=>[[x,-h,-.0175],[x,h,-.0175],[x,h,-.0192],[x,-h,-.0192]]),fit)
    if(o.name!=='sharps'){bar([.2,-.0195,0],[end-.012,-.009,0],.0036,steel,.0034,6);turned([[0,0],[0,.0055],[.014,.0045],[.014,0]],steel,{centre:[end-.022,-.009,0],n:8})}ball([end-.05,.026,0],[.006,.003,.0018],brass,{n:6})
    if(o.patchbox)pad([-.2,-.026,.0195],[.1,.03,.004],brass,[0,0,.12],.004)
  }else{
    const back=o.bolt==='rear'?-.03:0,B=gun
    // Receiver with the bolt
    bar([-.055,Y+.002,0],[.1,Y+.002,0],.0138,B,.0142,12)
    if(o.bolt==='auto'){box([.03,Y+.012,.002],[.09,.009,.02],B);bar([.02,Y+.002,.017],[.055,Y+.002,.017],.004,steel,.004,6);tube([[.07,Y,.016],[.16,-.002,.02],[.3,-.006,.019]],[[.003,.005],[.003,.005],[.002,.004]],B,{n:5});for(const s of [-1,1])bar([-.045,Y+.012,.012*s],[-.045,Y+.012,.017*s],.0065,B,.0065,9);box([-.045,Y+.018,0],[.012,.014,.012],B)}
    else if(o.bolt!=='lever'){
      bar([.005,Y+.006,0],[.075,Y+.006,0],.0112,steel,.0112,12);bar([-.085,Y+.002,0],[-.055,Y+.002,0],.0085,steel,.0115,10)
      if(o.bolt==='pull'){bar([-.03,Y+.002,.012],[-.03,Y+.002,.05],.0042,steel,.0042,7);ball([-.03,Y+.002,.053],.0085,steel,{n:9})}
      else{const down=o.bolt!=='straight',at=down?[[back,Y+.004,.012],[back-.003,Y-.004,.028],[back-.006,Y-.03,.034]]:[[back,Y+.004,.012],[back,Y+.006,.03],[back,Y+.006,.05]];tube(at,[.0042,.004,.0038],steel,{n:6,steps:3});ball(at[2],.0082,steel,{n:9})}
      if(o.cover)loft([slice(-.05,Y+.006,.0145,.016,10,1),slice(.1,Y+.006,.0145,.016,10,1)],B,{smooth:true})
      if(o.receiver)loft([slice(-.045,-.002,.026,.0192,10),slice(.115,-.003,.027,.0212,10)],B)
    }
    if(o.mag){const [x,l,d,t]=o.mag;pad([x,-.022-d/2,0],[l,d+.012,.019],B,[0,0,t],.004)}else if(o.bolt==='lever'){pad([.01,-.004,0],[.13,.056,.034],B,[],.006);tube([[.03,-.03,0],[-.02,-.062,0],[-.1,-.072,0],[-.17,-.07,0],[-.18,-.058,0]],[[.004,.006],[.004,.006],[.004,.006],[.004,.006],[.003,.004]],steel,{n:6,steps:4})}else if(!o.receiver)box([.07,-.028,0],[.09,.004,.016],B)
    if(o.gas){bar([end-.2,-.004,0],[end-.03,-.002,0],.0075,B,.0075,9);ring([end-.17,Y-.007,0],.0135,.003,B,[0,Math.PI/2,0],12)}
    // Sights: a leaf or a curved bed behind, a post in front, with ears on some
    if(o.sight==='lange')tube([[.13,Y+.012,0],[.16,Y+.028,0],[.19,Y+.024,0],[.235,Y+.012,0]],[[.007,.004],[.008,.004],[.008,.004],[.007,.003]],B,{n:6,steps:2});else box([.16,Y+.0165,0],[.06,.006,.014],B),box([.14,Y+.022,0],[.004,.008,.013],B)
    box([end-.016,Y+.0145,0],[.008,.012,.0025],B)
    if(o.snub){loft([slice(end-.055,.004,.0245,.019,12,1),slice(end-.004,.004,.0245,.0185,12,1)],B);for(const s of [-1,1])box([end-.02,Y+.022,.0125*s],[.03,.02,.003],B);bar([end-.004,-.012,0],[end+.012,-.012,0],.0058,B,.0058,8)}
    else if(!o.gas)bar([fore-.02,-.005,0],[end-.03,-.003,0],.0027,steel,.0027,6)
    bar([-butt*.62,-.05,.0215],[-butt*.62,-.05,.0195],.0105,steel,.0105,10)
  }
  if(sling){const low=o.side?[[-butt*.6,-.03,-.024],[-.1,-.03,-.032],[.1,-.022,-.034],[(o.bands||[.4])[0],0,-.0225]]:[[-butt*.62,-.086,0],[-.05,-.074,0],[.16,-.058,0],[(o.bands||[.4])[0]||.36,-.024,0]];tube(low,Array(4).fill([.012,.0018]),sling===true?hide:sling,{n:5,steps:4,across:o.side?[0,1,0]:[0,0,1]})}
  const [size,kind]=o.bayonet||[]
  if(kind==='socket'){bar([end-.075,Y,0],[end-.005,Y,0],.0142,steel,.0142,12);ring([end-.07,Y,0],.0142,.002,steel,[0,Math.PI/2,0],12);tube([[end-.025,Y,.012],[end-.012,Y,.028],[end+.022,.012,.034]],[.0055,.005,.006],steel,{n:6,steps:3});k.at([0,.012,.034],[Math.PI/2,0,0],()=>blade(k,[[end+.015,.007],[end+.05,.0115],[end+size*.75,.0075],[end+size,.0006]],.004))}
  else if(kind==='needle'){turned([[end-.12,.0],[end-.12,.0095],[end-.005,.0105],[end-.002,0]],['#c9ccd0','metal'],{centre:[0,-.011,0],n:10});box([end-.004,.0,0],[.008,.05,.012],steel);for(const t of [0,Math.PI/2])k.at([0,-.011,0],[t,0,0],()=>blade(k,[[end,.0052],[end+size*.8,.0038],[end+size,.0005]],.0016))}
  else if(kind==='spike'){bar([end-.07,Y,0],[end-.01,Y,0],.0118,steel,.0118,10);tube([[end-.025,Y,.01],[end-.01,Y,.024],[end+.02,Y,.026]],[.004,.004,.0045],steel,{n:5,steps:2});for(const t of [0,Math.PI/4])k.at([0,Y,.026],[t,0,0],()=>blade(k,[[end+.015,.005],[end+size*.85,.0032],[end+size,.0008]],.0032))}
  else if(kind==='folded'){blade(k,[[fore-size*.72,.0008,-.028],[fore-size*.6,.006,-.027],[end-.06,.007,-.014]],.003);pad([end-.045,-.008,0],[.035,.024,.013],steel,[],.004)}
  else if(kind){const g=kind==='brass';bar([end-.105,-.012,0],[end+.008,-.012,0],.011,g?brass:walnut,.0105,9);ball([end-.107,-.014,0],[.012,.013,.01],g?brass:steel,{n:8});box([end+.012,0,0],[.007,.048,.013],g?brass:steel);if(kind==='hook')tube([[end+.012,-.02,0],[end+.018,-.04,0],[end+.032,-.043,0]],[.004,.0035,.002],steel,{n:5});if(g)tube([[end+.01,-.022,0],[end-.04,-.044,0],[end-.1,-.026,0]],[.003,.004,.003],brass,{n:6});k.at([0,-.012,0],[],()=>blade(k,[[end+.016,.0115],[end+size*.82,.0108],[end+size,.0008]],.0032))}
  k.muzzle([end,Y,0],cal,'gun',o.name)
}

/** Draws a weapon that the hands hold at two places. sling: true or its look, act: what it does in a fight, thrust or cast. */
export function weapon(k,kind,hand,other,sling,act,pull=1){
  const {bar,box,tube,ball,turned,frame,pad,ring,loft}=k,u=other.map((v,i)=>v-hand[i]),far=Math.hypot(...u),along=d=>hand.map((v,i)=>v+u[i]/far*d)
  // The hands hold the weapon at two places. It is drawn lying along x, with the first hand at the origin and its upper side to the sky or the front.
  const held=draw=>frame(hand,u,[.6,1,0],act==='thrust'?()=>k.thrusts(kind==='eagle'||kind==='iklwa'?.2:.36,draw):act==='cast'&&kind!=='sling'?()=>k.darts(kind==='stickgrenade'?'bomb':'spear',draw):draw),shaft=(back,front,r,look=ash)=>bar([-back,0,0],[front,0,0],r,look,r*.85,10)
  const grip=(from,to,r,look)=>turned([[from,0],[from,r*.8],[(from+to)/2,r],[to,r*.85],[to,0]],look,{n:12}),wound=(from,to,r,n=7)=>{for(let i=0;i<n;i++)ring([from+(to-from)*(i+.5)/n,0,0],r,.0016,brass,[0,Math.PI/2,0],12)}
  const guard=()=>tube([[-.05,-.002,0],[-.01,-.052,0],[.05,-.055,0],[.085,-.012,0]],[.0045,.005,.006,.006],brass,{n:7})
  const pennant=(top,below)=>{for(const s of [1,-1])k.loft(Array.from({length:9},(_,i)=>{const t=i/8,x=1.6-t*.62,z=.03*Math.sin(t*8)*t,w=.17,tip=t>.6?(t-.6)/.4*.14:0;return [[x,s*w,z],[x,s*(.002+tip),z],[x,s*(.002+tip),z+.002],[x,s*w,z+.002]]}),[s>0?top:below,'cloth'])}
  const wood0=walnut,cloth2=c=>[c,'cloth'],loft2=(rows,look)=>k.loft(rows.map(([x,h,w])=>slice(x,0,h,w)),look,{smooth:true})
  const kinds={
    spear(){shaft(1,1.3,.013);point(k,1.3,.26,.026);turned([[-1.14,.001],[-1.06,.012],[-.98,.015],[-.98,0]],bronze,{n:12});for(const x of [-.05,.0,.05,.1])ring([x,0,0],.0145,.003,hide,[0,Math.PI/2,0],12)},
    sarissa(){shaft(1.3,3.9,.017);point(k,3.9,.3,.026);turned([[-1.6,.001],[-1.42,.013],[-1.28,.019],[-1.28,0]],bronze,{n:12});turned([[1.25,.0],[1.25,.02],[1.42,.02],[1.42,0]],bronze,{n:14})},
    // A stabbing spear of the Zulu: short shaft, broad blade
    iklwa(){shaft(.42,.38,.012,['#4b2d1c','wood']);for(let i=0;i<9;i++)ring([.27+i*.011,0,0],.0122,.0045,hide,[0,Math.PI/2,0],10);blade(k,[[.36,.006],[.42,.016],[.52,.021],[.64,.016],[.74,.0008]],.0035)},
    // The sickle sword of Egypt, cast in one piece of bronze
    khopesh(){grip(-.06,.06,.0135,['#3a2a1e','leather']);blade(k,[[.06,.009,0],[.2,.0085,0],[.25,.011,.022],[.32,.017,.05],[.41,.0195,.056],[.49,.016,.036],[.55,.009,0],[.575,.001,-.02]],.0055,bronze)},
    // A long straight sword with a guard across, as carried from the Celts to the Mamluks
    longsword(){grip(-.05,.055,.0135,hide);turned([[-.078,0],[-.074,.017],[-.06,.021],[-.05,.012],[-.05,0]],steel,{n:16});box([.062,0,0],[.014,.13,.018],steel);blade(k,[[.068,.024],[.5,.021],[.78,.016],[.85,.009],[.88,.0008]],.0045);for(const z of [-.0042,.0042])blade(k,[[.075,.006],[.6,.004],[.66,.0005]],.0004,['#8f959a','metal'])},
    // The Dacian falx: a long handle, a blade bent forward and sharp on the inside
    falx(){tube([[-.2,0,0],[.12,0,0],[.44,0,0]],[.016,.0155,.0175],ash,{n:10});for(const x of [.38,.43])ring([x,0,0],.0175,.004,gun,[0,Math.PI/2,0],12);blade(k,[[.42,.011,0],[.56,.019,.006],[.7,.022,.012],[.84,.02,.045],[.94,.015,.1],[1.0,.0008,.175]],.005)},
    halberd(){shaft(.75,1.1,.0155);for(const s of [-1,1])bar([.62,.0145*s,0],[1.05,.0135*s,0],.0035,steel,.0035,6);k.loft([[.012,.06,.012],[-.05,.075,.006],[-.115,.115,.003],[-.135,.135,.0008]].map(([y,w,t])=>[[1.02-w,y,-t],[1.02+w*.8,y,-t],[1.02+w*.8,y,t],[1.02-w,y,t]]),steel);k.loft([[.012,.028,.009],[.06,.02,.006],[.13,.002,.001]].map(([y,w,t])=>[[1.02-w-y*.2,y,-t],[1.02+w-y*.2,y,-t],[1.02+w-y*.2,y,t],[1.02-w-y*.2,y,t]]),steel);blade(k,[[1.08,.013],[1.16,.015],[1.4,.0008]],.009)},
    poleaxe(){shaft(.65,.8,.0165);for(const s of [-1,1])bar([.35,.0155*s,0],[.76,.0145*s,0],.004,steel,.004,6);k.loft([[.01,.03,.013],[-.045,.04,.007],[-.085,.07,.002],[-.092,.075,.0006]].map(([y,w,t])=>[[.76-w,y,-t],[.76+w,y,-t],[.76+w,y,t],[.76-w,y,t]]),steel);k.pad([.76,.045,0],[.045,.07,.042],steel,[],.004);blade(k,[[.79,.012],[.84,.012],[1.02,.0008]],.01);turned([[.62,.016],[.62,.045],[.628,.045],[.628,.016]],steel,{n:20})},
    // A flat club of oak with blades of obsidian set into both edges
    macuahuitl(){grip(-.1,.12,.0155,['#7a5a36','wood']);k.loft([[.1,.016,.012],[.18,.034,.012],[.7,.043,.012],[.72,.038,.01]].map(([x,h,w])=>slice(x,0,h,w,14,.4)),['#7a5a36','wood'],{smooth:true});for(const s of [-1,1])for(let i=0;i<8;i++){const x=.215+i*.062,y=(.0345+i*.0012)*s;k.loft([[y,.03,.004],[y+.02*s,.0285,.0025],[y+.03*s,.025,.0004]].map(([q,w,t])=>[[x-w,q,-t],[x+w,q,-t],[x+w,q,t],[x-w,q,t]]),['#14161a','metal'])}ring([-.1,0,0],.014,.004,hide,[0,Math.PI/2,0],12)},
    axe(){shaft(.62,.68,.0165);for(let i=0;i<6;i++)ring([-.45+i*.05,0,0],.0165,.003,hide,[0,Math.PI/2,0],10);k.loft([[-.045,.052,.0165],[.02,.03,.014],[.075,.045,.006],[.125,.105,.003],[.14,.12,.0006]].map(([y,w,t])=>[[.6-w,y,-t],[.6+w*.85,y,-t],[.6+w*.85,y,t],[.6-w,y,t]]),steel)},
    katana(){grip(-.13,.12,.0145,['#1f2430','cloth']);for(let i=0;i<8;i++)ball([-.11+i*.028,0,0],[.006,.0085,.0155],['#e9e5da','cloth'],{n:6});turned([[.12,0],[.12,.038],[.127,.038],[.127,0]],gun,{n:22});blade(k,[[.127,.0155,0],[.35,.015,.012],[.6,.014,.012],[.78,.013,-.004],[.85,.0008,-.004]],.0032)},
    longpike(){shaft(1.3,3.55,.0165);point(k,3.55,.22,.02);for(const s of [-1,1])bar([3.0,.014*s,0],[3.5,.012*s,0],.0035,steel,.0035,6)},
    // The hollow lance of the Polish hussars with its ball before the hand and a pennon of silk
    kopia(){bar([-.75,0,0],[0,0,0],.016,['#a02a26','paint'],.019,12);ball([.13,0,0],[.06,.065,.065],['#d9b04a','metal'],{n:18});bar([.17,0,0],[3.8,0,0],.026,['#a02a26','paint'],.011,14);for(let i=0;i<9;i++)ring([.4+i*.36,0,0],.0245-i*.0014,.003,['#d9b04a','metal'],[0,Math.PI/2,0],14);point(k,3.8,.2,.018);for(const s of [-1,1])k.loft(Array.from({length:12},(_,i)=>{const t=i/11,y=.03*Math.sin(t*9)*t,w=.12*(1-t*.75);return [[3.6-t*1.6,s*w+y,.02*Math.sin(t*12)],[3.6-t*1.6,y,.02*Math.sin(t*12)],[3.6-t*1.6,y,.02*Math.sin(t*12)+.002],[3.6-t*1.6,s*w+y,.02*Math.sin(t*12)+.002]]}),cloth2(s>0?'#e9e5da':'#b3282d'))},
    crossbow(){held(()=>{
      loft2([[-.42,.03,.02],[-.2,.026,.021],[.0,.024,.021],[.3,.022,.019],[.44,.018,.016]],['#6b4a2b','wood']);const loose=1-pull,tip=.42+.022*loose,nut=.1+.26*loose;tube([[tip,.0,-.36],[.47+.01*loose,.004,-.22],[.485,.006,0],[.47+.01*loose,.004,.22],[tip,.0,.36]],[[.008,.006],[.013,.009],[.017,.012],[.013,.009],[.008,.006]],['#4a3a2a','wood'],{n:9,steps:5,across:[0,1,0]});for(const s of [-1,1])bar([tip,.012,.355*s],[nut,.026,0],.0025,white,.0025,6)
      turned([[-.011,0],[-.011,.016],[.011,.016],[.011,0]],['#d9ceb2','leather'],{centre:[.09,.018,0],turn:[0,Math.PI/2,0],n:16});tube([[.09,-.02,0],[.0,-.06,0],[-.16,-.075,0]],[.004,.005,.004],gun,{n:6,steps:4});tube([[.45,.02,-.03],[.56,.01,-.045],[.58,.005,0],[.56,.01,.045],[.45,.02,.03]],[.006,.006,.007,.006,.006],gun,{n:6,steps:4})
    })},
    lance(){shaft(.95,1.65,.015);point(k,1.65,.22,.022);bar([-1.03,0,0],[-.95,0,0],.004,steel,.015,8);for(const s of [-1,1])bar([1.28,.013*s,0],[1.62,.012*s,0],.0035,steel,.0035,6);tube([[-.03,-.012,0],[-.06,-.1,.02],[.0,-.13,.02],[.05,-.012,0]],[.004,.004,.004,.004],white,{n:6})},
    pike(){shaft(.9,2.1,.015,['#2b2724','wood']);point(k,2.1,.2,.02);for(const s of [-1,1])bar([1.75,.013*s,0],[2.05,.012*s,0],.0035,steel,.0035,6)},
    javelin(){shaft(.55,.75,.009);point(k,.75,.17,.016);for(const x of [-.03,.0,.03])ring([x,0,0],.0105,.0025,hide,[0,Math.PI/2,0],10)},
    // A dart of the Aztecs with a point of obsidian and feathers
    dart(){shaft(.6,.7,.008);blade(k,[[.68,.006],[.71,.019],[.77,.016],[.84,.0006]],.005,['#14161a','metal']);for(const a of [0,2.1,4.2])k.at([0,0,0],[a,0,0],()=>box([-.5,.014,0],[.16,.024,.0014],['#a3282d','cloth']));for(const x of [.62,.65])ring([x,0,0],.0095,.0025,hide,[0,Math.PI/2,0],10)},
    pilum(){shaft(.6,.56,.014);turned([[.5,.014],[.56,.024],[.64,.024],[.68,.008]],ash,{n:4});for(const x of [.58,.62])ball([x,.022,0],.005,steel,{n:7});bar([.62,0,0],[1.2,0,0],.0058,gun,.005,8);blade(k,[[1.18,.005],[1.21,.013],[1.28,.0005]],.007);bar([-.68,0,0],[-.6,0,0],.003,steel,.013,8)},
    sword(){grip(-.045,.05,.0145,['#d9ceb2','leather']);wound(-.04,.045,.0142,4);ball([-.066,0,0],.024,['#6b4a2b','wood'],{n:14});ball([.066,0,0],[.018,.03,.022],['#6b4a2b','wood'],{n:14});blade(k,[[.08,.025],[.32,.022],[.46,.026],[.56,.018],[.66,.0008]],.0045)},
    sabre(){grip(-.05,.075,.0135,black);wound(-.045,.07,.0135);guard();box([.08,.0,0],[.012,.07,.02],brass);blade(k,[[.08,.0165,0],[.3,.016,.012],[.55,.0155,.004],[.75,.015,-.03],[.88,.008,-.068],[.94,.0008,-.09]],.0035)},
    straight(){grip(-.055,.085,.014,black);wound(-.05,.08,.014);for(const z of [-.03,0,.03])tube([[-.055,-.004,0],[0,-.045,z],[.07,-.04,z*1.3],[.092,-.01,z*.6]],[.004,.0045,.0045,.004],brass,{n:7});ball([.09,0,0],[.01,.046,.038],brass,{n:16});blade(k,[[.09,.0165],[.95,.014],[1.06,.0008]],.0045)},
    smg(){held(()=>{k.pad([-.24,-.03,0],[.2,.1,.036],walnut,[0,0,.12],.012);tube([[-.16,-.012,0],[-.04,-.012,0],[.12,-.005,0],[.2,.0,0]],[[.018,.03],[.017,.022],[.02,.022],[.012,.012]],walnut,{n:12});bar([-.02,.016,0],[.24,.016,0],.019,gun,.019,16);bar([.24,.016,0],[.5,.016,0],.0195,gun,.0195,16);for(let i=0;i<6;i++)for(const s of [-1,1])box([.27+i*.038,.02,.0175*s],[.024,.012,.006],['#0f1011','rubber']);turned([[.09,0],[.09,.074],[.135,.074],[.135,0]],gun,{centre:[0,-.068,0],n:36});turned([[.088,.03],[.14,.03],[.14,0]],steel,{centre:[0,-.068,0]});box([.03,.034,.012],[.02,.008,.012],steel);box([.47,.045,0],[.008,.025,.003],gun);k.muzzle([.5,.016,0],.009,'burst','smg');tube([[-.01,-.02,0],[.01,-.046,0],[.05,-.044,0],[.06,-.02,0]],[.003,.003,.003,.003],gun,{n:6})})},
    m16(){held(()=>{const b=['#1d1f21','rubber'];pad([-.24,-.012,0],[.24,.075,.036],b,[0,0,.06],.012);bar([-.13,.016,0],[-.04,.016,0],.017,b,.018,14);pad([.05,.008,0],[.2,.05,.034],gun,[],.006);tube([[.15,.012,0],[.3,.012,0],[.43,.012,0]],[[.031,.027],[.028,.025],[.024,.022]],b,{n:14,steps:4,relief:u=>.0014*Math.sin(u*130)});bar([.42,.016,0],[.6,.016,0],.0085,gun,.008,12);bar([.585,.016,0],[.625,.016,0],.0115,gun,.0115,10);k.loft([[.445,.0],[.475,.0]].map(([x])=>[[x,.02,-.006],[x+.012,.075,-.004],[x+.012,.075,.004],[x,.02,.006]]),gun);
      for(const x of [-.035,.115])bar([x,.03,0],[x+(x<0?.0:-.01),.066,0],.0075,gun,.006,8);bar([-.045,.068,0],[.125,.066,0],.0075,gun,.0065,10);pad([.085,-.07,0],[.058,.12,.021],gun,[0,0,.06],.004);tube([[-.03,-.02,0],[-.05,-.06,0],[-.07,-.105,0]],[[.02,.014],[.018,.0145],[.02,.014]],b,{n:10});tube([[-.02,-.022,0],[.0,-.046,0],[.045,-.044,0]],[.0025,.0025,.0025],gun,{n:5});k.muzzle([.625,.016,0],.00556,'burst','m16')})},
    // The Kalashnikov with its curved magazine; aks: with a folding stock of steel
    ak47(aks){held(()=>{const w=['#7a4a26','wood'];if(aks){for(const y of [.012,-.045])bar([-.33,y-.02,0],[-.06,y===.012?.012:-.012,0],.006,gun,.006,8);bar([-.33,-.07,0],[-.33,.0,0],.0065,gun,.0065,8)}else tube([[-.36,-.055,0],[-.2,-.035,0],[-.07,-.004,0]],[[.055,.019],[.04,.018],[.022,.015]],w,{n:14,across:[0,0,1]});
      pad([.05,.006,0],[.25,.05,.034],gun,[],.006);tube([[-.06,.034,0],[.05,.038,0],[.17,.034,0]],[[.012,.016],[.013,.016],[.011,.015]],gun,{n:10,relief:u=>.0012*Math.max(0,Math.sin(u*70))});tube([[.18,.004,0],[.28,.004,0],[.36,.004,0]],[[.026,.022],[.027,.023],[.02,.019]],w,{n:14});tube([[.2,.04,0],[.35,.038,0]],[[.013,.014],[.012,.013]],w,{n:10});bar([.34,.014,0],[.62,.014,0],.0088,gun,.008,12);bar([.34,.038,0],[.45,.036,0],.0085,gun,.0085,10);bar([.44,.014,0],[.455,.044,0],.007,gun,.007,8);bar([.56,.014,0],[.56,.06,0],.0045,gun,.004,7);bar([.60,.014,0],[.635,.014,0],.011,gun,.0105,10);box([.19,.052,0],[.05,.006,.014],gun);
      tube([[.12,-.01,0],[.128,-.075,0],[.155,-.135,0],[.195,-.185,0]],[[.031,.012],[.031,.012],[.031,.012],[.03,.0115]],aks?['#8a4a26','wood']:gun,{n:12,steps:4,across:[0,0,1],relief:(u,q)=>.0012*Math.sin(u*40)});tube([[-.02,-.015,0],[-.045,-.055,0],[-.062,-.1,0]],[[.02,.014],[.0175,.0145],[.0185,.014]],w,{n:10});tube([[.0,-.02,0],[.02,-.043,0],[.075,-.038,0]],[.0025,.0025,.0025],gun,{n:5});bar([.09,.022,.017],[.09,.022,.036],.0045,steel,.004,7);k.muzzle([.635,.014,0],aks?.00545:.00762,'burst',aks?'aks74':'ak47')})},
    aks74(){kinds.ak47(true)},
    mp(){held(()=>{bar([-.04,.02,0],[.19,.02,0],.0185,gun,.0185,16);bar([.19,.02,0],[.45,.02,0],.0095,gun,.0085,12);bar([.44,.02,0],[.46,.02,0],.0125,gun,.0125,12);k.muzzle([.46,.02,0],.009,'burst','mp');k.pad([.13,-.12,0],[.034,.22,.02],gun,[],.004);k.pad([.13,-.02,0],[.05,.055,.034],gun,[],.006);tube([[-.02,.0,0],[-.045,-.05,0],[-.055,-.095,0]],[[.014,.019],[.015,.019],[.014,.018]],['#3a2017','rubber'],{n:12});for(const s of [-1,1])bar([-.04,.01,.014*s],[-.28,-.02,.014*s],.0045,gun,.0045,7);tube([[-.28,.02,0],[-.295,-.04,0],[-.29,-.09,0]],[[.018,.004],[.02,.004],[.018,.004]],gun,{n:8});k.pad([.06,-.005,0],[.2,.022,.03],['#3a2017','rubber'],[],.008);box([.43,.045,0],[.006,.03,.003],gun);box([.02,.043,0],[.02,.012,.014],gun)})},
    thompson(){held(()=>{tube([[-.36,-.07,0],[-.2,-.045,0],[-.07,-.02,0]],[[.02,.055],[.019,.038],[.016,.02]],walnut,{n:14});k.pad([.06,.012,0],[.26,.05,.034],gun,[],.006);bar([.19,.018,0],[.46,.018,0],.0125,gun,.01,14);for(let i=0;i<9;i++)ring([.205+i*.017,.018,0],.0135,.002,gun,[0,Math.PI/2,0],16);bar([.45,.018,0],[.49,.018,0],.0145,gun,.0145,14);k.pad([.13,-.095,0],[.042,.17,.02],gun,[0,0,-.05],.004);tube([[-.02,-.01,0],[-.045,-.055,0],[-.055,-.1,0]],[[.014,.02],[.015,.019],[.014,.018]],walnut,{n:12});k.pad([.27,-.014,0],[.14,.034,.036],walnut,[],.01);box([.05,.042,0],[.02,.012,.012],steel);k.muzzle([.49,.018,0],.0114,'burst','thompson');box([-.05,.046,0],[.025,.02,.016],gun);box([.47,.04,0],[.006,.022,.003],gun)})},
    lmg(){held(()=>{tube([[-.36,-.06,0],[-.22,-.04,0],[-.08,-.01,0]],[[.021,.06],[.02,.04],[.017,.024]],walnut,{n:14});k.pad([.08,.005,0],[.34,.052,.036],gun,[],.006);bar([.25,.02,0],[.82,.02,0],.0145,gun,.011,16);for(let i=0;i<8;i++)ring([.27+i*.022,.02,0],.0165,.0022,gun,[0,Math.PI/2,0],16);turned([[.8,.011],[.88,.021],[.88,0]],gun,{centre:[0,.02,0]});bar([.25,-.012,0],[.7,-.012,0],.009,gun,.009,10);k.muzzle([.88,.02,0],.0077,'burst','lmg');tube([[.1,.03,0],[.115,.12,0],[.16,.21,0]],[[.0115,.034],[.0115,.034],[.0115,.032]],gun,{n:4});for(const s of [-1,1]){bar([.68,-.0,0],[.74,-.24,.12*s],.006,gun,.006,8);ball([.74,-.245,.12*s],[.022,.006,.014],gun,{n:8})}tube([[-.03,-.02,0],[-.05,-.06,0],[-.06,-.1,0]],[[.013,.018],[.014,.017],[.013,.016]],walnut,{n:12});tube([[.2,.05,0],[.24,.095,0],[.3,.09,0]],[.007,.008,.007],walnut,{n:8})})},
    stickgrenade(){held(()=>{bar([-.1,0,0],[.2,0,0],.0125,ash,.0115,14);turned([[.2,0],[.2,.02],[.21,.0345],[.31,.0345],[.316,.03],[.316,0]],gun,{n:24});turned([[-.115,0],[-.115,.014],[-.095,.014],[-.095,0]],gun,{n:14});box([.26,.036,0],[.07,.004,.012],steel)})},
    kukri(){held(()=>{grip(-.06,.055,.015,walnut);ring([0,0,0],.015,.002,brass,[0,Math.PI/2,0],12);box([.06,0,0],[.012,.034,.02],brass);blade(k,[[.06,.014,0],[.16,.015,.004],[.22,.021,-.01],[.3,.027,-.03],[.37,.018,-.05],[.42,.0008,-.066]],.005)})},
    // The curved sword of the Iberians, sharp on the inside
    falcata(){grip(-.05,.05,.014,['#3a2a1e','leather']);tube([[-.05,-.012,0],[-.075,-.022,0],[-.07,-.045,0]],[.013,.013,.006],steel,{n:8,steps:3});box([.058,0,0],[.012,.044,.02],steel);blade(k,[[.06,.017,.002],[.18,.0165,.012],[.3,.02,.008],[.42,.0265,-.01],[.52,.02,-.028],[.6,.0008,-.05]],.0045)},
    // The light battle-axe of the Sacae
    sagaris(){shaft(.18,.52,.0125);for(let i=0;i<4;i++)ring([-.08+i*.04,0,0],.0128,.0025,hide,[0,Math.PI/2,0],10);k.loft([[.012,.022,.013],[-.04,.024,.006],[-.09,.042,.0025],[-.1,.046,.0006]].map(([y,w,t])=>[[.47-w,y,-t],[.47+w,y,-t],[.47+w,y,t],[.47-w,y,t]]),bronze);tube([[.47,.01,0],[.475,.06,0],[.455,.12,0]],[.011,.007,.0008],bronze,{n:8,steps:3})},
    // Lances with a pennant of two colours
    uhlan(){kinds.lance();pennant('#e9e5da','#1b1b1d')},
    uhlanaustrian(){kinds.lance();pennant('#1b1b1d','#d9b04a')},
    // The rammer of the gunners, with the sponge at its other end
    rammer(){shaft(.95,1.0,.0155);turned([[1.0,0],[1.0,.045],[1.02,.05],[1.12,.05],[1.13,.044],[1.13,0]],ash,{n:20});turned([[-1.16,0],[-1.155,.045],[-1.0,.052],[-.95,.04],[-.945,0]],['#b9ad95','fur'],{n:20})},
    sten(){held(()=>{bar([-.12,.018,0],[.2,.018,0],.0185,gun,.0185,16);bar([.2,.018,0],[.3,.018,0],.021,gun,.021,14);for(let i=0;i<4;i++)for(const s of [-1,1])ball([.215+i*.022,.02,.0205*s],[.007,.006,.002],dark,{n:7});bar([.3,.018,0],[.39,.018,0],.0085,gun,.0085,12);tube([[-.42,-.05,0],[-.3,-.03,0],[-.13,.002,0]],[[.05,.018],[.034,.018],[.02,.016]],walnut,{n:12,across:[0,0,1]});tube([[-.03,-.01,0],[-.05,-.055,0],[-.06,-.1,0]],[[.014,.019],[.014,.018],[.014,.017]],walnut,{n:12});pad([.13,.016,-.03],[.05,.036,.05],gun,[],.005);pad([.13,.016,-.14],[.034,.018,.2],gun,[],.003);tube([[-.02,-.012,0],[.0,-.04,0],[.05,-.036,0],[.055,-.004,0]],[.0025,.0025,.0025,.0025],gun,{n:5});box([.37,.04,0],[.006,.022,.003],gun);k.muzzle([.39,.018,0],.009,'burst','sten')})},
    // The machine gun 42 with its belt and bipod
    mg42(){held(()=>{tube([[-.4,-.02,0],[-.28,-.012,0],[-.14,.012,0]],[[.055,.02],[.036,.02],[.024,.02]],['#3a2017','rubber'],{n:12,across:[0,0,1]});pad([.04,.016,0],[.34,.06,.05],gun,[],.006);pad([.03,.053,0],[.22,.018,.052],gun,[],.006);loft([slice(.2,.018,.03,.026),slice(.68,.018,.028,.025)],gun);for(let i=0;i<7;i++)for(const s of [-1,1])box([.25+i*.06,.026,.0255*s],[.04,.012,.004],dark);bar([.68,.018,0],[.75,.018,0],.02,gun,.015,14);tube([[-.04,-.01,0],[-.065,-.055,0],[-.075,-.1,0]],[[.014,.019],[.014,.018],[.014,.017]],['#3a2017','rubber'],{n:12});for(const s of [-1,1]){bar([.6,-.01,0],[.64,-.25,.13*s],.006,gun,.006,8);ball([.64,-.255,.13*s],[.02,.006,.014],gun,{n:8})}for(let i=0;i<11;i++){const q=i/10,y=.03-.2*q**1.5,z=-.035-.05*Math.sin(q*2);bar([.03,y,z],[.095,y,z],.0055,brass,.003,7)}box([.62,.055,0],[.006,.03,.003],gun);k.muzzle([.75,.018,0],.0079,'burst','mg42')})},
    staff(){held(()=>{tube([[-.35,0,0],[-.1,.008,0],[.15,-.005,0],[.45,.002,0]],[.013,.015,.013,.015],['#6b4a2b','wood'],{n:9,relief:(u,w)=>.0025*Math.sin(u*31)*Math.sin(u*31)});ball([-.36,0,0],.024,['#6b4a2b','wood'])})},
    eagle(){held(()=>{shaft(1.15,1.05,.016);bar([-1.27,0,0],[-1.15,0,0],.002,bronze,.016,10);for(const x of [.35,.55,.75]){turned([[x-.008,.018],[x-.008,.07],[x+.008,.07],[x+.008,.018]],['#e0b64a','metal'],{n:30});turned([[x-.012,0],[x-.012,.03],[x+.012,.03],[x+.012,0]],bronze,{n:20})}})
      const e=along(1.05),g=['#e0b64a','metal'],feathers=(u,w)=>.004*Math.sin(u*40+w*2)
      k.pad([e[0],e[1]+.02,e[2]],[.15,.04,.1],g,[],.008);tube([[e[0]-.05,e[1]+.05,e[2]],[e[0]-.005,e[1]+.12,e[2]],[e[0]+.02,e[1]+.2,e[2]],[e[0]+.03,e[1]+.25,e[2]]],[[.03,.03],[.045,.05],[.035,.036],[.02,.022]],g,{n:16,steps:6,relief:feathers});ball([e[0]+.045,e[1]+.27,e[2]],[.032,.026,.022],g);tube([[e[0]+.07,e[1]+.272,e[2]],[e[0]+.095,e[1]+.266,e[2]],[e[0]+.098,e[1]+.248,e[2]]],[.011,.007,.001],g,{n:8})
      for(const s of [-1,1]){for(let i=0;i<6;i++)tube([[e[0]-.005-i*.008,e[1]+.19-i*.008,e[2]+.03*s],[e[0]-.03-i*.006,e[1]+.33-i*.022,e[2]+(.1+i*.018)*s],[e[0]-.04-i*.006,e[1]+.49-i*.045,e[2]+(.07+i*.034)*s]],[[.01,.02],[.007,.02],[.003,.006]],g,{n:7});bar([e[0],e[1]+.06,e[2]+.025*s],[e[0]+.02,e[1]+.03,e[2]+.03*s],.01,g,.014,8)}},
    longbow(){kinds.bow([[-.27,.86],[-.2,.72],[-.02,.38]],['#8a5a30','wood'])},
    horsebow(){kinds.bow([[-.04,.52],[-.17,.44],[.0,.24]],['#3a2a1e','leather'])},
    yumi(){kinds.bow([[-.2,1.18],[-.22,1.05],[.0,.55]],['#1f1614','paint'],.58)},
    // tips: places behind the hand and above it from the end inwards, low: how much shorter the lower half is
    bow(tips=[[-.13,.68],[-.16,.62],[.02,.36]],walnut=wood0,low=1){
      // When the string is let go, the limbs straighten and the tips move forward and apart.
      const h=hand,loose=1-pull,[end,nock,mid]=tips,far=Math.min(nock[1]*1.1,Math.hypot(h[0]+nock[0]-.03,nock[1])),to=[-brace,far],ends=[nock,end].map((p,i)=>i?[p[0]+(to[0]-nock[0])*loose,p[1]+(to[1]-nock[1])*loose]:[p[0]+(to[0]-p[0])*loose,p[1]+(to[1]-p[1])*loose]),bent=[ends[1],ends[0],[mid[0]+.012*loose,mid[1]*(1+.05*loose)]]
      const part=(s,f)=>bent.map(([x,y])=>[h[0]+x,h[1]+y*s*f,h[2]]);tube([...part(1,1),[h[0]+.05,h[1],h[2]],...part(-1,low).reverse()],[[.005,.004],[.008,.006],[.016,.009],[.014,.014],[.016,.009],[.008,.006],[.005,.004]],walnut,{n:12,steps:7});for(let i=-4;i<5;i++)ring([h[0]+.05,h[1]+i*.012,h[2]],.0145,.003,hide,[Math.PI/2,0,0],14)
      for(const s of [-1,1])bar([h[0]+bent[1][0],h[1]+bent[1][1]*(s<0?-low:1),h[2]],other,.0018,white,.0018,6)
    },
    sling(){const e=[hand[0]-.5,hand[1]+.33,hand[2]+.05];for(const d of [-.012,.012])tube([[hand[0],hand[1]+d,hand[2]],[hand[0]-.22,hand[1]+.2+d,hand[2]+.06],[e[0],e[1]+d,e[2]]],[.0035,.0035,.0035],hide,{n:7,steps:7});tube([[e[0]+.05,e[1],e[2]],[e[0]-.01,e[1]-.024,e[2]],[e[0]-.07,e[1]+.005,e[2]]],[[.012,.006],[.028,.006],[.012,.006]],hide,{n:10});k.darts('stone',()=>ball([e[0]-.01,e[1]+.004,e[2]],[.03,.02,.02],['#77777a','iron']))}
  }
  if(arms[kind])return held(()=>firearm(k,{...arms[kind],name:kind},sling))
  ;['spear','sarissa','lance','pike','javelin','dart','pilum','sword','sabre','straight','iklwa','axe','katana','longpike','kopia','khopesh','longsword','falx','halberd','poleaxe','macuahuitl','falcata','sagaris','uhlan','uhlanaustrian','rammer'].includes(kind)?held(kinds[kind]):kinds[kind]()
}

