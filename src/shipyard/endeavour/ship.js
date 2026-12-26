import {INK,ROPE,IRON,line,area,areas,many,box,ring,span,dots,square,part} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {DEEP,foliage,GOLD,rail as carved,british,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'

/** Cook's Endeavour for the drawings in ../draw.js, as fitted out in July 1768. o.alt shows the decks after the refit of October 1771. */
const {lines,masts,side:at,railAt,dx,wx}=v
const by=(l,k)=>x=>lineAt(l,x)+k
const WOOD='#cf9f5e',CAP='#6f4d2c',GLASS='#cfe0e4'
const outline=()=>[...v.counter,...span(-7,v.step1-.2,1).map(x=>[x,railAt(x)]),[v.step1,railAt(v.step1)],[v.step1+.05,railAt(v.step1+.1)],...span(v.step1+1,98,1).map(x=>[x,railAt(x)]),...v.stem,[v.post[0][0],0]]
/** Open rails on stanchions, timber heads at the bow and the stocks of the swivel guns. */
const stanchions={after:[335,411,470,488,567,606,645,683,722],waist:[740,761,787,813,838,863,889,913],heads:[970,990,1010,1028,1053,1086,1117]}
const stocks=[299,376,453,532,948,1144]
const railing=()=>[[lines.railAfter,lines.after,stanchions.after],[lines.railWaist,lines.fore,stanchions.waist]].map(([top,foot,posts])=>[areas(posts.map(x=>{const p=at(x,0)[0];return square(p-.22,lineAt(foot,p)-.2,p+.22,lineAt(top,p))}),WOOD,{w:.8}),area([...top.map(([x,z])=>[x,z+.32]),...[...top].reverse().map(([x,z])=>[x,z-.12])],CAP,{w:.8})]).concat(areas(stanchions.heads.map(x=>{const p=at(x,0)[0];return square(p-.3,railAt(p)-.2,p+.3,railAt(p)+1.9)}),WOOD,{w:.8}))
const swivels=()=>stocks.map(x=>{const p=at(x,0)[0],z=railAt(p);return [area([[p-.38,z-2],[p+.38,z-2],[p+.32,z+2.3],[p-.32,z+2.3]],'#8a6234',{w:.8}),line([[p,z+2.3],[p,z+2.8]],{w:1.4,c:IRON}),area([[p-1.5,z+2.86],[p+1.5,z+2.95],[p+1.6,z+3.3],[p-1.5,z+3.4]],IRON,{w:.6}),line([[p-1.5,z+3.1],[p-2.3,z+2.9]],{w:1,c:IRON})]})
const LIGHTS=[[508,139],[666,268.5-101],[790,161],[888,129],[1001,142]].map(([x,y])=>at(x,y))
const scuttles=()=>LIGHTS.map(([x,z])=>[box(x,z-1.05,x+1.4,z,'#8a6234',{w:.9}),many([[[x+.2,z-.85],[x+1.2,z-.2]],[[x+.2,z-.2],[x+1.2,z-.85]]],{w:.4})])
const over=()=>[part('rail',railing()),part('swivels',swivels()),part('scuttles',scuttles())]
/** Badge on the quarter with one window, after the draught. */
const badge=(o={},x0=0,z0=0)=>{
  const p=l=>l.map(q=>at(...q)).map(([x,z])=>[x-x0,z-z0]),shape=round(p([[362,72],[369,69],[377,73],[385,86],[389,98],[389,107],[383,113],[376,111],[366,101],[359,97],[357,85],[362,72]]),4)
  return [area(shape,GOLD,{w:1.1}),area(round(p([[364,75],[370,72],[376,76],[383,88],[385,97],[378,106],[368,99],[361,95],[360,85],[364,75]]),4),'#c98f3d',{w:.6}),windows(p([[364,79],[376,81],[382,97],[370,95]]),1,{f:WOOD,rows:3,cols:2}),volute(p([[384,105]])[0],.55,1.7,-1,GOLD),foliage(p([[359,92],[364,102],[374,110]]),.5),foliage(p([[372,71],[381,79],[388,93]]),.45)]
}
function sternFace(){
  const half=z=>8.7-(z-19)*.252,q=(a,z)=>[a*half(z),z],out=[]
  out.push(area([...[17,19,22,25,28].map(z=>q(1,z)),[half(29.4),29.4],...round([[5.2,30.6],[2.6,31.4],[0,31.7],[-2.6,31.4],[-5.2,30.6]],4),...[29.4,28,25,22,19,17].map(z=>q(-1,z))],WOOD,{w:1.5}))
  out.push(many(span(17.6,20,.8).map(z=>[q(-.98,z),q(.98,z)]),{w:.45,c:'#8b6a3c'}))
  // Four windows of the great cabin with a carved panel over the rudder.
  for(const s of [1,-1])for(const [a,b] of [[.2,.47],[.56,.86]])out.push(windows([q(s*a,25.4),q(s*b,25.4),q(s*b,21.5),q(s*a,21.5)],1,{f:WOOD,rows:4,cols:3}))
  out.push(area([q(-.13,25.4),q(.13,25.4),q(.13,21.5),q(-.13,21.5)],'#bf8a45',{w:.8}),foliage([[0,21.9],[.3,23.4],[0,25]],.55))
  out.push([[20.6,3],[26.2,2.6]].map(([z,w])=>carved([q(-.99,z),[0,z+.35],q(.99,z)],w)),[1,-1].map(s=>[volute([s*4.6,28.3],.8,1.8,s,GOLD),foliage([[s*3.6,28.4],[s*2,28.9],[s*.4,28.8]],.6)]),line(round([[-6.1,29.3],[-3,30.8],[0,31.3],[3,30.8],[6.1,29.3]],5),{w:3.4,c:CAP}))
  out.push(part('timberPorts',[1,-1].map(s=>[area([[s*2.4,15.6],[s*4.7,15.6],[s*4.7,13.2],[s*2.4,13.2]],'#7a5a35',{w:1.1}),many([[[s*2.4,14.4],[s*4.7,14.4]]],{w:.5}),dots([[s*2.7,15.2],[s*4.4,15.2],[s*2.7,13.6],[s*4.4,13.6]],{w:1.3,c:INK})])))
  return out
}
const slope=.352,sprit={x:86.4,z:23.4,slope}
const hatch=(decks,x0,x1,h,kind,id,more)=>({decks,x0,x1,h,kind,id,...more})
const room=(id,deck,x0,x1,y0,y1,kind,name,more)=>({id,deck,x0,x1,y0,y1,kind,name,...more}),A={when:false},W={when:true}
const F='afterFall',L='lowerDeck',P='platform'
const gun={long:5.6,k:.8,shot:4}
export const spec={
  name:'Endeavour',without:['pump','binnacle'],length:98.4,breadth:29.2,midship:52,water:13.8,reach:[2,93],stations:v.stations,bowRail:98.4,waleFrom:-2,
  box:{back:-11,front:112,top:38,high:128,head:170,left:270,end:38,cut:39,ruler:60},keel:[.4,92,1.05],stem:v.stem,post:v.post,stemThick:1.3,
  outline,rail:railAt,section:v.section,floor:v.floor,keelson:v.floor.map(([x,z])=>[x,z+.35]),keelsonDeep:1.1,thick:()=>1,
  rows:{bottom:15},sheer:x=>railAt(x),
  wales:[{low:lines.waleLow,high:lines.waleHigh,planks:4},{low:by(lines.channel,-.45),high:by(lines.channel,.35),planks:1,rows:7,f:()=>'#7a5230'}],
  colours:()=>({wood:WOOD,bottom:'white',wale:'#2b2724',seams:['#8b6a3c']}),
  mouldings:()=>[{z:x=>railAt(x)-.12,w:3.4,c:CAP}],
  decks:[
    {id:P,line:v.platform,from:18.8,to:30,beam:.5,plank:.2,step:3,light:true},{id:'forePlatform',line:v.forePlatform,from:85,to:93,beam:.5,plank:.2,step:2.4,light:true},
    {id:L,line:v.lowerDeck,from:-.6,to:97,beam:.95,plank:.25,step:5.9,half:v.outlines.lower},
    {id:F,line:v.afterFall,from:-3.6,to:42.9,beam:.5,plank:.2,step:3.4,light:true},{id:'foreFall',line:v.foreFall,from:78.9,to:97.6,beam:.5,plank:.2,step:3.4,light:true},
    {id:'upperDeck',line:v.mainDeck,from:43.2,to:78.8,beam:.75,plank:.25,step:5.4,f:'#f3e3c2'},{id:'forecastle',line:v.forecastle,from:78.9,to:97.8,beam:.6,plank:.22,step:3.6},
    {id:'quarterDeck',line:v.quarterDeck,from:-7,to:47,beam:.6,plank:.22,step:4.2,f:'#f0ddb8'}],
  hatches:[
    hatch(['quarterDeck'],21.1,29.5,3.8,'grate','companion'),hatch(['quarterDeck',F],32.6,36.4,4,'ladder'),hatch(['upperDeck'],48.6,57.1,6.3,'grate','mainHatch'),hatch(['upperDeck'],65.7,69.7,5.4,'grate','foreHatch'),hatch(['forecastle'],79.3,82.1,2.4,'ladder'),
    hatch([L],10.9,13.5,2.2,'grate','breadHatch'),hatch([L],21.8,27.4,4,'ladder'),hatch([L],31.4,34.9,4.8,'grate'),hatch([L],48.8,55.8,5,'grate','mainHatch'),hatch([L],65.4,68.8,4.8,'grate','foreHatch'),hatch([P],22.5,28.8,4,'grate')],
  rooms:[
    room('breadRoom','floor',1.6,18.6,undefined,undefined,'bread','Bread room',{top:L}),room('fishRoom','floor',19,30,undefined,undefined,'casks','Fish room',{top:P}),room('hold','floor',30.2,38.7,undefined,undefined,'casks',undefined,{top:L}),
    room('well','floor',38.9,44.4,-3.1,3.1,'well','Pump well',{top:L,at:-2.4}),room('shotLocker','floor',44.4,46.7,-3.1,3.1,'shot','Shot',{top:L}),room('hold','floor',46.9,84.6,undefined,undefined,'casks','Hold',{top:L,size:16}),room('coal','floor',75,84.6,-99,-4,'coal','Coal',{top:L}),
    room('stewardRoom',P,18.8,26.6,5.2,99,'store',["Steward's",'room']),room('slops',P,26.6,30,5.6,99,'store','Slops'),room('captainStore',P,18.8,29.4,-99,-3.2,'store',["Captain's",'store room']),
    room('magazine','forePlatform',85,90,-99,3.6,'powder','Magazine',{at:-5}),room('lightRoom','forePlatform',85,87.4,3.7,5.8,'light','Light',{size:7}),room('gunnerStore','forePlatform',90,93.6,-99,99,'store',["Gunner's",'store']),
    // Lower deck, 1768 and 1771.
    room('lieutenant',L,2,11.8,5.1,99,'cabin',['First','Lieutenant'],A),room('surgeonCabin',L,11.8,18.4,5.4,99,'cabin','Surgeon',A),room('gunnerCabin',L,18.4,24.6,5.8,99,'cabin','Gunner',A),
    room('master',L,2,11.8,-99,-5.1,'cabin','Master',A),room('secondLieutenant',L,11.8,18.4,-99,-5.4,'cabin',['Second','Lieutenant'],A),room('clerk',L,18.4,24.6,-99,-5.9,'cabin',["Captain's",'clerk'],A),
    room('mess',L,36,47.6,4.6,99,'mess',undefined,{both:true,open:'both'}),room('mess',L,56.6,64.8,4.6,99,'mess',undefined,{both:true,open:'both'}),room('mess',L,3,20,5,99,'mess',undefined,{both:true,open:'both',...W}),
    room('sailRoom',L,65.2,71.8,7.3,99,'store',['Sail','room'],A),room('boatswainCabin',L,71.8,78.4,7.3,99,'cabin',['Boatswain’s','cabin'],A),room('boatswainStore',L,78.4,92.6,7.3,99,'store',['Boatswain’s','store room'],A),
    room('carpenterCabin',L,71.5,78.2,-99,-7.1,'cabin',['Carpenter’s','cabin'],A),room('carpenterStore',L,78.2,92.6,-99,-7.1,'store',['Carpenter’s','store room']),room('sailRoom',L,85,92,-7,4.5,'store',['Sail','room'],{at:-3}),room('passage',L,85,92,4.6,7.2,'plain',['To the','magazine'],{size:7}),room('gunnerStore',L,92,96.6,-7,7,'store',["Gunner's",'stores'],{size:8}),
    room('sailRoom',L,wx(905),wx(1012),7.4,99,'store','Sail room',W),room('boatswainStore',L,wx(1012),92.6,7.4,99,'store',['Boatswain’s','store room'],W),room('cookCabin',L,wx(959),78.2,-99,-7,'cabin',['Cook’s','cabin'],W),
    // After fall: Banks and his people in 1768, officers in 1771.
    room('greatCabin',F,-2.6,11.8,undefined,undefined,'great','Great cabin',{table:4.4,...A}),room('captainBed',F,11.9,22.2,4.5,99,'cabin',['Captain’s','bed place'],A),room('steerage',F,11.9,18,-1.3,4.5,'plain','Lobby',{hides:true,...A}),room('banks',F,11.9,18,-99,-1.3,'cabin',['Mr Banks’s','bed place'],{at:-7,...A}),
    room('green',F,18,27.2,-99,-5.4,'cabin',['Mr Green’s','cabin'],A),room('draughtsmen',F,22.2,29.8,6,99,'cabin',['Draughtsmen’s','cabin'],A),room('assistants',F,29.8,37.6,6,99,'cabin',['Draughtsmen','and assistants','to Mr Banks'],A),room('draughtsmen',F,27.2,35.1,-99,-5.4,'cabin',['Draughtsmen’s','cabin'],A),room('pantry',F,35.1,38.8,-99,-5.4,'store','Pantry',A),room('pantry',F,38.9,42.8,3.4,99,'store','Pantry',A),
    room('captainCabin',F,-2.6,wx(443),undefined,undefined,'great','Captain’s cabin',{table:4.4,...W}),room('steerage',F,wx(443),18.4,-1.1,99,'plain','Lobby',{hides:true,...W}),room('bedPlace',F,wx(443),18.9,-99,-1.1,'cabin','Bed place',W),
    room('surgeonCabin',F,18.4,wx(555),6,99,'cabin','Surgeon',W),room('gunnerCabin',F,wx(555),wx(614),6,99,'cabin','Gunner',W),room('boatswainCabin',F,wx(614),wx(672),6,99,'cabin','Boatswain',W),room('master',F,18.9,wx(564),-99,-3.6,'cabin','Master',W),room('mateCabin',F,wx(564),wx(619),-99,-5.5,'cabin','Mate',W),room('carpenterCabin',F,wx(619),wx(672),-99,-5.5,'cabin','Carpenter',W)],
  batteries:[{id:'waistGuns',deck:'upperDeck',ports:[49.4,56.6,64],w:1.9,h:1.5,sill:1.5,lid:false,racks:false,open:true,gun},{id:'quarterGuns',deck:'quarterDeck',ports:[1.4,18.4],w:1.9,h:1.5,sill:1.2,lid:false,racks:false,open:true,gun}],
  fixtures:[
    {id:'capstan',kind:'capstan',x:30.7,deck:'quarterDeck',foot:F,short:true},{id:'wheel',kind:'wheel',x:dx(394),deck:'quarterDeck',k:.95},{id:'tiller',kind:'tiller',x0:-5,x1:9,deck:'quarterDeck',high:1.5},
    {id:'handPumps',kind:'handPumps',x:40.4,deck:'quarterDeck'},{id:'handPumps',kind:'handPumps',x:43.9,deck:'quarterDeck'},
    {id:'galley',kind:'stove',x:71,k:.76,wide:4,deck:L,funnel:'upperDeck'},{id:'windlass',kind:'windlass',x:76.2,deck:'upperDeck',half:9},{id:'bell',kind:'bell',x:80.4,deck:'forecastle',k:.9},
    {id:'topsailBitts',kind:'bitts',x:38.4,deck:'quarterDeck',half:2,k:.4,h:3.4},{id:'topsailBitts',kind:'bitts',x:46,deck:'quarterDeck',half:2,k:.4,h:3.4},{id:'topsailBitts',kind:'bitts',x:81.8,deck:'forecastle',half:1.2,k:.4,h:3.4},{id:'topsailBitts',kind:'bitts',x:86.4,deck:'forecastle',half:1.2,k:.4,h:3.4}],
  plans:{
    quarter:{name:'Quarterdeck, main deck and forecastle',decks:['quarterDeck','forecastle'],waist:'upperDeck',boats:true,outside:true,half:v.outlines.quarter,wall:.5,knees:false},
    fall:{name:'After fall and foremost fall',decks:[F,'foreFall'],waist:L,waistPart:L,half:v.outlines.fall,wall:.8,knees:false},
    lower:{name:'Lower deck',decks:[L],wall:1},hold:{name:'Hold and platforms',decks:[P,'forePlatform'],floor:true,half:v.outlines.hold,wall:.7,knees:false,masts:true}},
  boats:[{x:52,z:23.4,l:19,wide:6.6,y:0},{x:53,z:25.6,l:17,wide:5,y:0,f:'#d5c094'},{x:60,z:23.4,l:12.6,wide:4.6,y:-6.4,f:'#e0d0a8'}],
  rig:v.rigged,sprit:{...sprit,low:v.spars.bowsprit,from:6,show:26,boom:v.spars.jibboom,boomFrom:24,yard:v.spars.spritsailYard,mainStay:[91,26],bob:[[27,97.6,13]],gammon:{f:[14.4],x:98.8,z:22},striker:0,heel:[sprit.x,sprit.z]},
  gaff:{feet:v.spars.gaff.feet,thick:6.5,up:.66,drop:5.2,clear:6.4},taff:-6,men:[[25,'quarterDeck'],[60,'upperDeck'],[45,L],[8,F]],
  rudder:{shape:[at(326,96),at(334,96),at(337,131),[.1,-1],at(327,286),at(321,205),at(319,161),at(322,140),at(320,118)],wide:2.2,irons:[.6,3,6.2,9.8,14]},marks:true,
  hawse:[at(1134,119)],anchor:{at:[93.5,20.6],long:10,cable:.5},cathead:[95,23.6],steps:[dx(640)-.4],fenders:[],
  catheadSide:()=>[area([at(1099,92),at(1099,84),at(1118,82),at(1118,90)],'#a98250'),line([at(1112,83),at(1112,91)],{w:.9})],
  head:()=>'',gallery:badge,sternFace,lanterns:()=>[[-8.4,31.6,.95]],ensign:()=>british([-8.6,47],15,{red:true}),over,
  crossExtra:(x,o,{rail,curve})=>{const half=curve.at(-1)[0],top=x<=v.step1?lineAt(lines.railAfter,x):x<=lines.railWaist.at(-1)[0]?lineAt(lines.railWaist,x):0;return top?part('rail',[1,-1].map(s=>[area([[s*(half-.55),rail+.3],[s*(half-.15),rail+.3],[s*(half-.4),top],[s*(half-.75),top]],WOOD,{w:.7}),area([[s*(half-1),top],[s*(half-.1),top],[s*(half-.1),top+.4],[s*(half-1),top+.4]],CAP,{w:.7})])):''},
  longOver:()=>over().slice(0,2),
  gallerPlan:()=>[1,-1].map(s=>area([[.2,s*9.4],[1,s*10.4],[3.2,s*10.5],[3.8,s*9.8]],GOLD,{w:.9}))}
export const ship=shipyard(spec)
export const enlarged=()=>fittings(spec,[gunPiece(ship,spec.batteries[0],'Four-pounder · Vierpfünder'),['swivel','swivels','Swivel gun · Drehbasse',[-2,2],-2.4,[area([[-.45,-2],[.45,-2],[.38,2.3],[-.38,2.3]],'#8a6234'),many([-1,1.2].map(z=>[[-.42,z],[.42,z]]),{w:2,c:IRON}),line([[0,2.3],[0,2.9]],{w:2.4,c:IRON}),line([[-.25,3.3],[-.25,2.9],[.25,2.9],[.25,3.3]],{w:1.4,c:IRON}),area([[-1.3,2.98],[1.4,3.06],[1.6,2.98],[1.62,3.56],[1.4,3.48],[-1.3,3.6]],IRON,{w:.9}),many([-.8,-.1,.7].map(x=>[[x,3.02],[x,3.56]]),{w:.6,c:'#9aa0a3'}),line([[-1.3,3.3],[-2.3,2.9]],{w:2,c:IRON}),ring(-2.4,2.86,.14,{w:1.4,c:IRON})],5,6.4],['badge','gallery','Badge on the quarter · Seitentasche',[-1,1],-.4,badge({},2,21),4.6,6.4]])
