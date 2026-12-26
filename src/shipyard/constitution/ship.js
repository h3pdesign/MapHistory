import {INK,IRON,RED,ROPE,line,area,areas,many,box,part,pole,ring,span,dots,square} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {DEEP,figure,foliage,GOLD,headFrame,rail as carved,tier,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'

/** USS Constitution for the drawings in ../draw.js, in the war of 1812. o.alt shows her as she first went to sea in 1798. */
const {lines,gunDeck,sparDeck,berthDeck,orlop,floor,near,sx,sz}=v
const at=(l,by)=>x=>lineAt(l,x)+by
const curve=l=>round(l.map(([x,y])=>[sx(x),sz(y)]),4)
const BLACK='#2b2724',WHITE='#ece4cd',OCHRE='#d8a74e'
const outline=o=>[...v.counter,...span(-10.6,v.beak-.2,.9).map(x=>[x,v.railAt(x,o?.alt)]),[v.beak+.3,o?.alt?38.6:v.railAt(v.beak)],...v.stem,[v.post[0][0],0]]
const sternX=z=>{const c=v.counter;for(let i=1;i<c.length;i++)if(z<=c[i][1])return c[i-1][0]+(c[i][0]-c[i-1][0])*(z-c[i-1][1])/(c[i][1]-c[i-1][1]);return c.at(-1)[0]}
const aft=z=>sternX(z)+.4,fore=z=>5.9-(z-30.2)*.41

/* ---- stern and bow ---- */
function gallery(o){
  const old=o.alt,ground=old?'#4a3a28':BLACK,trim=old?GOLD:WHITE
  const shell=curve([[128,148],[205,151],[211,152],[203,160],[185,165],[165,163],[145,156],[128,148]]),belt=[[aft(30.6),30.6],[5.7,30.1],[4.6,27.7],[-4.6,28.2]]
  const crown=curve([[104,65],[150,66],[158,72],[178,78],[190,82],[203,95],[113,87]])
  return [area(shell,ground,{w:1}),many(span(-3.4,3.6,1).map(x=>[[2,25.9],[x,27.8]]),{w:1.4,c:trim}),area(belt,ground,{w:1}),foliage([[4.4,29],[1,29.4],[-2,28.9],[-5,29.6]],.75,trim),
    windows(tier(aft,fore,31.2,35.2),4,{f:trim,rows:4,cols:3,pilaster:old?GOLD:'#d8cfb6'}),area(crown,ground,{w:1}),old?[foliage([[3.4,35.4],[-1,36.4],[-6.6,36.6]],.7),foliage([[0,37],[-3,37.6],[-7,37.7]],.6),volute([4.2,34.6],.6,2,1,GOLD)]:line(curve([[108,78],[150,80],[180,85],[198,94]]),{w:2,c:trim}),
    [[31,3],[35.4,3.2],[30.4,2]].map(([z,w])=>carved([[aft(z),z],[fore(z)+.2,z-.4]],w,trim))]
}
/** An eagle with raised wings over a shield. */
const eagle=([x,z],k,c=GOLD)=>{
  const p=(a,b)=>[x+a*k,z+b*k],wing=s=>round([p(s*.4,.4),p(s*1.4,1.5),p(s*3,2.1),p(s*4.6,1.6),p(s*4,.9),p(s*3.7,.3),p(s*2.8,.1),p(s*2.2,-.5),p(s*1.3,-.5),p(s*.5,-.9)],3)
  return [[1,-1].map(s=>[area(wing(s),c,{w:.9}),many([1,1.8,2.6,3.4].map(a=>[p(s*a,.9+a*.2),p(s*(a+.25),-.5+a*.28)]),{w:.6,c:DEEP})]),area(round([p(-.6,.8),p(-.2,1.7),p(.1,2.2),p(.7,2),p(1,1.7),p(.5,1.6),p(.7,.6),p(.4,-1.6),p(-.4,-1.6)],3),c,{w:.9}),area([p(-.7,.5),p(.7,.5),p(.7,-.4),p(0,-1.1),p(-.7,-.4)],'#f4efe2',{w:.7}),many([-.35,0,.35].map(a=>[p(a,.2),p(a,-.6)]),{w:1.4*k,c:'#b5232b'}),area([p(-.7,.5),p(.7,.5),p(.7,.15),p(-.7,.15)],'#2a4a86',{w:.5})]
}
function sternFace(o){
  const h=z=>lineAt([[26,12.4],[29,13.4],[31.4,13.2],[36,12.4],[41.4,11.2]],z),old=o.alt,trim=old?GOLD:WHITE,crown=[[-h(39),39],[-9.6,41],[-5,41.7],[0,41.9],[5,41.7],[9.6,41],[h(39),39]],out=[]
  out.push(area([[-h(26),26],[-h(29),29],[-h(31.4),31.4],[-h(36),36],...round(crown,4),[h(36),36],[h(31.4),31.4],[h(29),29],[h(26),26]],old?'#4a3a28':BLACK,{w:1.5}))
  out.push(windows([[-h(35.6)+.5,35.6],[h(35.6)-.5,35.6],[h(31.6)-.5,31.6],[-h(31.6)+.5,31.6]],6,{f:trim,rows:4,cols:3,pilaster:old?GOLD:'#d8cfb6'}))
  // Carved drops between the windows; five were renewed in October 1812.
  out.push([-2,-1,0,1,2].map(i=>foliage([[i*4.15,35.4],[i*4.15+.1,34],[i*4.15,32.2]],.5,old?DEEP:GOLD)))
  out.push([[29.3,2.6],[31.1,3],[36.2,3]].map(([z,w])=>carved([[-h(z),z],[0,z+.35],[h(z),z]],w,trim)),carved(crown,3.4,trim),`<text x="0" y="-366" text-anchor="middle" font-size="9.5" letter-spacing="2.4" fill="${trim}" font-family="Georgia,'Times New Roman',serif">CONSTITUTION</text>`)
  if(old)out.push([1,-1].map(s=>[figure([s*6.8,39.2],.5,{robe:s>0?'#f0e8d2':'#5d87a1'}),foliage([[s*11,37.4],[s*9.4,39],[s*8,40.2]],.8)]),eagle([0,39.4],.75))
  else out.push([1,-1].map(s=>foliage([[s*11,37.4],[s*7,38.6],[s*3.4,39.4]],.7)),eagle([0,39.4],.6))
  return out
}
const headRails=[[[1580,75],[1590,100],[1610,112],[1640,113],[1680,105],[1710,92],[1733,72]],[[1563,92],[1572,116],[1600,128],[1640,128],[1690,115],[1720,98],[1734,80]]].map(curve)
const head=o=>[headFrame(v.cutwater,v.stem.filter(q=>q[1]<37),{from:-1,f:o.alt?'#c9a468':'#5b4a36',cheeks:[[[1580,150],[1620,147],[1660,138],[1700,125],[1720,112],[1734,86]],[[1580,173],[1640,163],[1690,145],[1722,122],[1727,112]]].map(curve),timbers:[[1608,113,145],[1636,113,141],[1670,107,134],[1700,95,119]].map(([x,a,b])=>[[sx(x),sz(a)],[sx(x-4),sz(b)]]),grating:[sx(1600),sx(1720),headRails[1],headRails[0]],rails:headRails}),foliage(curve([[1640,155],[1690,136],[1735,110],[1750,96]]),.7,o.alt?GOLD:WHITE),volute([sx(1752),sz(116)],.7,2,1,DEEP)]
/** Hercules with club and lion skin, carved by the Skillins of Boston or by Rush; lost in 1804. Later a plain scroll. */
const hercules=([x,z],k)=>[figure([x,z],k,{robe:'#c9a24a',arm:false}),area(round([[x-1.4*k,z+1.6*k],[x-1.9*k,z-.6*k],[x-1.7*k,z-3.6*k],[x-1*k,z-2.4*k],[x-.6*k,z+.6*k]],3),'#a8763a',{w:.8}),line([[x+.6*k,z+.8*k],[x+1.7*k,z-.4*k],[x+2*k,z+.3*k]],{w:3.4*k,c:'#e3b98a'}),area(round([[x+1.8*k,z-.2*k],[x+1.6*k,z+2.6*k],[x+2*k,z+4.4*k],[x+2.7*k,z+4.2*k],[x+2.6*k,z+2.4*k],[x+2.1*k,z-.2*k]],3),'#8a6234',{w:.9})]
const billet=([x,z],k,c=WHITE)=>[area(round([[x-2*k,z-3.4*k],[x-.6*k,z-1*k],[x-.9*k,z+.9*k],[x+.3*k,z+1.6*k],[x+1.6*k,z+.8*k],[x+1.4*k,z-1.6*k],[x+.6*k,z-3.4*k]],4),'#5b4a36',{w:1}),volute([x+.3*k,z+.3*k],1.15*k,2.6,1,INK),volute([x+.3*k,z+.3*k],1*k,2.6,1,c),foliage([[x-1.2*k,z-3*k],[x-.1*k,z-1.6*k],[x+.7*k,z-1.2*k]],.6*k,c)]
const figureOn=o=>o.alt?hercules([sx(1764),sz(38)+3.4],.95):billet([sx(1763),sz(48)],1.05)
/** Flag with fifteen stars and fifteen stripes, in use from 1795 to 1818. */
function ensign([x,z],l){
  const high=l*.55,p=(a,b)=>[x-1-l*a+l*.03*b,z-l*(.13*a+.02*Math.sin(a*6))-high*b],strip=(b0,b1,a0=0)=>[...span(0,6,1).map(i=>p(a0+(1-a0)*i/6,b0)),...span(0,6,1).map(i=>p(1-(1-a0)*i/6,b1))]
  const c0=8/15,star=(a,b)=>{const [m,n]=p(a,b),r=l*.022;return span(0,9,1).map(i=>{const q=i*Math.PI/5+Math.PI/2,k=i%2?r*.42:r;return [m+k*Math.cos(q),n+k*Math.sin(q)]})}
  return [area(strip(0,1),'#f8f3e6',{w:.9}),areas(span(0,14,2).map(i=>strip(i/15,(i+1)/15)),'#b5232b',{w:.2}),area([...span(0,4,1).map(i=>p(i*.1,0)),...span(0,4,1).map(i=>p(.4-i*.1,c0))],'#2a3f73',{w:.5}),areas(span(0,4,1).flatMap(r=>span(0,2,1).map(i=>star(.06+i*.125+(r%2)*.045,.055+r*.105))),'#fbf8f0',{w:.2})]
}
const slope=.494,sprit={x:160.5,z:26.4,slope}
/* ---- upper works of 1798 ---- */
const netting=()=>{
  const xs=span(sx(858),sx(1475),4.4),low=x=>v.railAt(x,true)+.35,cells=span(sx(858),sx(1475),.9)
  return [many(cells.map(x=>[[x,low(x)],[x+3,v.netTop(x+3)]]).filter(q=>q[1][0]<sx(1480)),{w:.45,c:ROPE}),many(cells.map(x=>[[x+3,low(x+3)],[x,v.netTop(x)]]).filter(q=>q[0][0]<sx(1480)),{w:.45,c:ROPE}),many(xs.map(x=>[[x,low(x)-.3],[x,v.netTop(x)]]),{w:2.2,c:IRON}),line(span(sx(858),sx(1475),3).map(x=>[x,v.netTop(x)]),{w:2,c:ROPE}),areas(span(sx(1485),sx(1625),2.4).map(x=>square(x,low(x)-.4,x+.8,low(x)+1.7)),'#8a6234',{w:.8})]
}
const over=o=>o.alt?part('netting',netting()):''
/* ---- inside ---- */
const S1=near('mizzen',491,8.6),SF=near('fore',231,8.6),G=near('mizzen',346,6.82),GM=near('main',670,6.82),GF=near('fore',1182,6.82),O=near('mizzen',273,6.76),OM=near('main',594,6.76),OF=near('fore',1123,6.76)
const hatch=(decks,x0,x1,h,kind,id)=>({decks,x0,x1,h,kind,id})
const room=(id,deck,x0,x1,y0,y1,kind,name,more)=>({id,deck,x0,x1,y0,y1,kind,name,...more})
const halfAt=(x,z)=>lineAt(v.section(x).map(([h,q])=>[q,h]),z)
/** Outline of the orlop, which is open to the hold between its two parts. */
const LOW=up=>[...span(15,159,4).map(x=>[x,halfAt(x,lineAt(orlop,x)+up)]),[163.5,halfAt(163.5,lineAt(orlop,163.5)+up)],[166,.5]]
const openHold=(o,{half})=>part('hold',area([...span(97,126,29).map(x=>[x,half(x)-1.8]),...span(97,126,29).reverse().map(x=>[x,1.8-half(x)])],'#e9dcb8',{w:1}),areas(span(97.6,122,4).flatMap(x=>span(-8,8,1).map(i=>square(x,i*2.25-1,x+3.6,i*2.25+1)).filter(q=>Math.abs(q[0][1])<half(x)-3)),'#b98f58',{w:.7}),many(span(97.6,122,4).flatMap(x=>span(-8,8,1).filter(i=>Math.abs(i*2.25)<half(x)-4).flatMap(i=>[.6,1.3,2.3,3].map(k=>[[x+k,i*2.25-1],[x+k,i*2.25+1]]))),{w:.6,c:'#6b4a2b'}))
const B='berthDeck',L='orlop',F='foreOrlop'
/** The single long gun that could be moved to either bow. */
const chaser={id:'chaser',at:163,near:5,when:false,deck:'sparDeck',
  long:(q,{z})=>{const f=z('sparDeck',163);return [area([[157.8,f+.5],[164.4,f+.5],[164.4,f+1.5],[161,f+1.9],[157.8,f+1.6]],'#8c5a2b',{w:.8}),[158.8,163.2].map(x=>ring(x,f+.5,.55,{f:'#6d4522',w:.7})),area([[157.4,f+2.7],[163,f+2.6],[166.8,f+2.4],[166.8,f+1.8],[163,f+1.7],[157.4,f+1.6]],IRON,{w:.8}),ring(157,f+2.15,.26,{f:IRON})]},
  cross:(q,{z,x})=>{const f=z('sparDeck',x);return [box(-.9,f+.4,.9,f+1.5,'#8c5a2b',{w:.8}),[1,-1].map(s=>box(s*.9,f,s*1.3,f+1,'#6d4522',{w:.6})),ring(0,f+2.15,.55,{f:IRON}),ring(0,f+2.15,.24,{f:'#111'})]},
  plan:()=>[box(157.8,-.9,164.4,.9,'#8c5a2b',{w:.8}),area([[157.4,-.55],[163,-.5],[166.8,-.34],[166.8,.34],[163,.5],[157.4,.55]],IRON,{w:.8}),ring(157,0,.26,{f:IRON})]}
export const spec={
  name:'USS Constitution',length:v.stem[0][0]+.2,breadth:v.recorded.breadth,midship:106,water:20,reach:[2,172],stations:v.stations,bowRail:v.beak-.3,waleFrom:-2,
  box:{back:-14,front:194,top:52,high:216,head:330,end:50},keel:[.4,151,1.9],stem:v.stem,post:v.post,stemThick:1.8,
  outline,rail:(x,o)=>v.railAt(x,o?.alt),section:v.section,floor,keelson:floor.map(([x,z])=>[x,z+1.6]),keelsonDeep:1.6,thick:z=>1.85-.95*Math.min(1,Math.max(0,(z-20)/14)),
  rows:{bottom:20},sheer:lines.sheer,
  wales:[{low:lines.waleLow,high:lines.waleHigh,planks:6}],
  colours:o=>({wood:BLACK,bottom:'copper',wale:BLACK,lid:o.alt?OCHRE:WHITE,seam:'#5d554c',upperSeam:o.alt?'#8a7a56':'#8f8876',shut:o.alt?OCHRE:WHITE,bands:[[at(gunDeck,1.9),lines.strake,o.alt?OCHRE:WHITE]]}),
  mouldings:()=>[{z:lines.strake,w:2.6,c:'#2b2724',gold:false},{z:lines.sheer,w:3.4,c:BLACK,gold:false},{z:at(gunDeck,1.9),w:1.6,c:BLACK,gold:false}],
  decks:[
    {id:'orlop',line:orlop,from:15,to:97,beam:.85,plank:.25,light:true},{id:'foreOrlop',line:orlop,from:126,to:163.5,beam:.85,plank:.25,light:true},
    {id:'berthDeck',line:berthDeck,from:1.6,to:172.6,beam:1.05,plank:.3,step:5.4},{id:'gunDeck',line:gunDeck,from:-4.6,to:174.6,beam:1.2,plank:.35,step:5.4,f:'#f0ddb8',half:[[-4.8,12.9],[0,13.9],[6.7,15.6],[15,17.4],[25,18.6],[40,19.6],[60,20.3],[85,20.8],[115,20.8],[130,20.2],[145,18.7],[155,16.5],[162,13.8],[168,9.8],[172,5.6],[174.6,.5]]},
    {id:'sparDeck',line:sparDeck,from:-7,to:v.beak,beam:.95,plank:.3,step:5.4,half:[[-7.4,13.4],...v.top.filter(q=>q[0]>0&&q[0]<176),[v.beak,.6]]}],
  hatches:[
    hatch(['sparDeck'],80.4,123.4,7.4,'grate','waist'),hatch(['gunDeck','berthDeck'],GM(755),GM(818),6.2,'grate','mainHatch'),hatch(['gunDeck','berthDeck'],GF(968),GF(1032),4.2,'ladder','foreHatch'),hatch(['gunDeck'],GM(860),GM(938),3.6,'grate'),
    hatch(['sparDeck'],S1(594),S1(637),2.8,'ladder'),hatch(['sparDeck'],S1(682),S1(726),2.8,'ladder'),hatch(['sparDeck'],S1(778),S1(830),2.8,'ladder'),hatch(['gunDeck'],G(375),G(420),2.8,'ladder'),hatch(['gunDeck','berthDeck'],G(487),G(528),2.8,'ladder'),hatch(['gunDeck','berthDeck'],G(568),G(604),2.8,'ladder'),
    hatch(['orlop'],O(410),O(446),3.1,'grate'),hatch(['orlop'],O(490),O(512),2.7,'grate'),hatch(['orlop'],89,95.6,3.6,'grate'),
    hatch(['sparDeck'],SF(134),SF(166),2.4,'grate'),hatch(['sparDeck','gunDeck','berthDeck'],SF(256),SF(292),2,'ladder'),hatch(['foreOrlop'],OF(1142),OF(1166),2,'ladder')],
  rooms:[
    room('shotLocker','floor',62.4,66,-3,3,'shot'),room('well','floor',66,78,-4.6,4.6,'well','Pump well',{at:-3.4}),
    room('store','floor',22,43,undefined,undefined,'store',['Dry','stores'],{size:11}),room('wetStores','floor',43,51.6,undefined,undefined,'casks',["Purser's",'wet stores']),room('spiritRoom','floor',51.6,62.4,undefined,undefined,'spirit',['Spirit','room']),
    room('hold','floor',78.4,126,undefined,undefined,'casks','Hold',{size:18}),room('magazine','floor',126.4,141.6,undefined,undefined,'powder',['Fore magazine'],{size:12}),room('coal','floor',142,150,-4,4,'coal'),
    room('breadRoom',L,O(215),O(377),undefined,undefined,'bread','Bread rooms',{size:13,at:5}),room('cockpit',L,O(377),O(487),-8.4,8.4,'plain','Cockpit',{f:'#efe3cb',open:'fore',at:6}),room('surgeon',L,O(377),O(487),8.8,99,'cabin',["Surgeon's",'mates'],{both:true}),
    room('orlopStores',L,O(487),O(526),4,99,'store',['Stores'],{both:true}),room('cables',L,O(526),OM(680),4.6,99,'cables','Cable tier',{both:true,open:'both'}),
    room('sailRoom',F,OF(965),OF(1045),2.9,99,'sails','Sail room',{both:true}),room('lightRoom',F,OF(968),OF(992),-2.6,2.6,'light',undefined,{f:'#f7e6b0'}),room('storeroom',F,OF(1045),OF(1165),undefined,undefined,'store',['General','storeroom'],{at:5.6}),room('paint',F,OF(1165),163.4,undefined,undefined,'store'),
    room('pantry',B,2,13.4,undefined,undefined,'store','Pantry',{size:11,at:4.4}),room('wardroom',B,13.4,45.2,-8,8,'ward','Wardroom',{size:13,table:34,at:-5}),room('officers',B,13.4,45.2,8.4,99,'cabin',["Officers'",'cabins'],{both:true}),room('steerage',B,45.4,57.4,8,99,'cabin','Steerage',{both:true}),
    room('mess',B,79,152,6.6,99,'mess',undefined,{both:true,open:'both'}),room('sickBerth',B,158,167,undefined,undefined,'cabin',['Sick bay'],{size:11}),
    room('greatCabin','gunDeck',-4.4,G(227),-8,8,'great',['After','cabin'],{hides:true,table:1.2,at:5.2}),room('bedPlace','gunDeck',-4.4,G(227),8.2,99,'cabin',undefined,{both:true,hides:true}),room('diningCabin','gunDeck',G(227),G(330),undefined,undefined,'great',"Captain's cabin",{f:'#dde4d3',at:5.4,size:12}),
    room('galley','gunDeck',138,147.4,-5.4,5.4,'galley',undefined,{open:'both'}),room('manger','gunDeck',167.4,174,undefined,undefined,'pens','Manger')],
  batteries:[
    {id:'lowerGuns',deck:'gunDeck',ports:v.gunPorts,w:3.4,h:2.9,sill:2.2,gun:{long:9.5,k:1.4,shot:24}},
    {id:'carronades',deck:'sparDeck',ports:[...v.aftPorts,...v.forePorts],w:2.6,h:3.2,sill:1,lid:false,racks:false,when:false,gun:{long:4.4,k:1.4,carronade:true}},
    {id:'quarterGuns',deck:'sparDeck',ports:v.aftPorts.slice(0,7),w:2.6,h:3,sill:1.1,lid:false,racks:false,when:true,gun:{long:7.4,k:1.1,shot:12}}],
  fixtures:[
    {id:'capstan',kind:'capstan',x:S1(752),deck:'gunDeck',up:'sparDeck'},{id:'wheel',kind:'wheel',x:S1(524),deck:'sparDeck',k:1.15},{id:'binnacle',kind:'binnacle',x:S1(568),deck:'sparDeck'},{id:'skylight',kind:'skylight',x:S1(346),l:4,deck:'sparDeck'},
    {id:'tiller',kind:'tiller',x0:-1,x1:13,deck:'berthDeck',high:4.7,wheel:{x:S1(524),deck:'sparDeck'}},{id:'chainPumps',kind:'chainPumps',x:GM(630),deck:'gunDeck'},{id:'handPumps',kind:'handPumps',x:GM(708),deck:'gunDeck'},
    {id:'bitts',kind:'bitts',x:GF(1058),deck:'gunDeck',half:4.4,k:.8,h:4},{id:'bitts',kind:'bitts',x:GF(1156),deck:'gunDeck',half:4.4,k:.8,h:4},{id:'galley',kind:'stove',x:GF(1090),k:.95,wide:7,deck:'gunDeck',funnel:'sparDeck'},{id:'bell',kind:'bell',x:127.6,deck:'sparDeck'},chaser],
  plans:{
    spar:{name:'Spar deck',decks:['sparDeck'],boats:true,outside:true,wall:.9},gun:{name:'Gun deck',decks:['gunDeck'],wall:1.5},berth:{name:'Berth deck',decks:['berthDeck'],wall:1.8},orlop:{name:'Orlop',decks:['orlop','foreOrlop'],wall:1.8,knees:false,half:LOW(1.5),over:openHold},
    hold:{name:'Hold',decks:[],below:'orlop',floor:true,half:[[8,2],...span(12,164,4).map(x=>[x,halfAt(x,lineAt(floor,x)+5)]),[168,1]],wall:1.2,knees:false}},
  boats:[{x:84,z:33.9,l:36,wide:9.6,y:0},{x:87,z:36.7,l:28,wide:7.4,y:0,f:'#d5c094'}],
  rig:v.rigged,sprit:{...sprit,low:v.spars.bowsprit,from:15,show:30,boom:v.spars.jibboom,boomFrom:47,yard:v.spars.spritsailYard,mainStay:[158,38.4],bob:[[44,186,29.4],[54,187.4,31.4]],gammon:{f:[25],x:182.4,z:35.6},striker:12,strikerTo:[190,37],heel:[sprit.x,sprit.z],
    extra:(R,o)=>part('boom',pole([v.masts.mizzen-1,v.railAt(20)+2.4],[v.masts.mizzen-1-v.spars.boom.feet,v.railAt(-9)+2.2],v.spars.boom.thick,8,'#6b4a2b'))},
  gaff:{...v.spars.gaff,up:.433,drop:5,clear:3.4},taff:-11,men:[[48,'sparDeck'],[112,'gunDeck'],[74,'berthDeck'],[36,'orlop']],
  rudder:{shape:[[-1,31],[v.post[1][0]+.2,27.6],[v.post[0][0]-.2,-1.9],[v.post[0][0]-5,-1.9],[v.post[0][0]-5,17],[-4.2,19.6],[-3.6,28],[-2.6,31]],wide:3,irons:[1.6,6.4,11.2,16,20.8]},
  hawse:[[sx(1600),sz(159)],[sx(1613),sz(157)]],anchor:{at:[167.4,35.8],long:16.5,cable:.75},cathead:[171,39.4],steps:[sx(823)],fenders:[sx(848)],
  catheadSide:()=>[area([[1545,88],[1586,52],[1597,49],[1598,60],[1590,68],[1562,90]].map(([x,y])=>[sx(x),sz(y)]),'#8a6a42'),line(curve([[1587,53],[1588,68]]),{w:.9}),dots([[1593,54],[1593,61]].map(([x,y])=>[sx(x),sz(y)]),{w:2.2})],
  head,figure:figureOn,gallery,sternFace,over,lanterns:()=>[[-11.8,43.2,1.6]],ensign:()=>ensign([-13.4,98.6],25),
  headPlan:()=>[area([[177,1.1],[193,.6],[193,-.6],[177,-1.1]],'#8a6a42'),[1,-1].map(s=>[carved([[170,s*12],[177,s*8.4],[185,s*4.2],[191.6,s*1]],3),many(span(178,189,.8).map(x=>[[x,s],[x,s*Math.max(1.1,lineAt([[170,11.4],[177,7.8],[185,3.7],[191.6,.9]],x))]]),{w:.6,c:DEEP}),box(180,s*2.4,184,s*4.2,'#c9a468',{w:.8}),ring(182,s*3.3,.6,{f:INK})])],
  gallerPlan:(p,o)=>[1,-1].map(s=>area([[-7.6,s*12.6],[-6.6,s*14.4],[-3,s*16.4],[3,s*17],[5.9,s*15.6],[5.9,s*14.4],[-6.6,s*13]],o.alt?'#c9a468':'#4a4038',{w:1})),
  bowFace:(r,o)=>[[1,-1].map(s=>[carved([[r+s*12,36],[r+s*7,32.6],[r+s*3,33],[r+s*1,37]],3),carved([[r+s*11.4,33.4],[r+s*6,30.6],[r+s*2.6,31.2],[r+s*.9,35]],3),carved([[r+s*9,26.6],[r+s*5,26.4],[r+s*2.2,28],[r+s*.8,32]],2.6)]),o.alt?hercules([r-.3,44.4],1.05):billet([r,41],1.1)]}
export const ship=shipyard(spec)
const gun=id=>spec.batteries.find(b=>b.id===id)
export const enlarged=()=>fittings(spec,[gunPiece(ship,gun('lowerGuns'),'24-pounder · 24-Pfünder'),gunPiece(ship,gun('carronades'),'32-pounder carronade · 32-Pfünder-Karronade'),['hercules','figurehead','Figurehead until 1804 · Galionsfigur bis 1804',[-3,3],-5.6,hercules([0,0],1),8,6],['eagle','sternBody','Eagle of the stern, drawn freely · Adler am Heck, frei gezeichnet',[-3,3],-2.4,eagle([0,0],1),10,3]])
