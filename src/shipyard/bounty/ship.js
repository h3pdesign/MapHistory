import {IRON,line,area,areas,many,box,ring,span,dots,square,part} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {DEEP,figure,foliage,GOLD,headFrame,rail as carved,british,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'

/** Bligh's Bounty for the drawings in ../draw.js, as fitted at Deptford in 1787. The breadfruit plants stand in the pots, o.alt shows the pots still empty. */
const {lines,side:at,railAt,dx,gx,gy}=v
const by=(l,k)=>x=>lineAt(l,x)+k
const WOOD='#c9964f',CAP='#5f4128',CLAY='#c0643f',LEAF='#5f8a3c',PALE='#8fb45c'
const outline=()=>[...v.counter,...span(-8.5,85,1).map(x=>[x,railAt(x)]),...v.stem,[v.post[0][0],0]]
const curve=l=>round(l.map(q=>at(...q)),4)

/* ---- the garden ---- */
/** Places of the pots on the lower deck, after the plan of November 1787: five tables, and shelves along the sides and the stern. */
const row=(x0,x1,count)=>span(0,count-1,1).map(i=>gx(x0+(x1-x0)*i/(count-1)))
const wallAt=x=>lineAt(v.outlines.lower,x)-1.15
const tables=[
  {z:1.2,rows:[258,280,302,324,346].map(y=>[gy(y),row(158,790,28)])},
  {z:1.2,rows:[400,424,447,470,494,517].map(y=>[gy(y),[...row(130,460,15),...row(567,790,10)]])},
  {z:1.2,rows:[574,601,628,655].map(y=>[gy(y),row(158,790,27)])},
  ...[1,-1].map(s=>({z:1.2,rows:[7.95,8.8,9.7].map(y=>[s*y,row(180,838,28).filter(x=>wallAt(x)>y+.4)])}))]
const benches=[[gx(138),gx(812),gy(358),gy(244)],[gx(105),gx(472),gy(532),gy(385)],[gx(544),gx(812),gy(532),gy(385)],[gx(136),gx(812),gy(670),gy(559)]]
const shelfX=span(0,23,1).map(i=>3.2+i*.9)
const deckAt=x=>lineAt(v.lowerDeck,x)
const leaves=(x,z,k,s)=>[line([[x,z],[x+s*.05*k,z+1.1*k]],{w:1.2,c:'#6d5a34'}),areas([[-.62,.95],[.6,1.05],[-.4,1.45],[.42,1.55],[0,1.75]].map(([a,b])=>[[x+s*.03,z+.55*k+b*.25*k],[x+a*k*.55-.12*k,z+b*k*.86],[x+a*k,z+b*k],[x+a*k*.6+.12*k,z+b*k*.74]]),LEAF,{w:.4})]
const pot=(x,z,plant,i,k=1)=>[area([[x-.33*k,z],[x+.33*k,z],[x+.25*k,z-.8*k],[x-.25*k,z-.8*k]],CLAY,{w:.5}),area([[x-.37*k,z+.02],[x+.37*k,z+.02],[x+.37*k,z-.16*k],[x-.37*k,z-.16*k]],'#cf7a50',{w:.4}),plant?leaves(x,z,k*(.62+.12*(i%3)),i%2?1:-1):'']
/** A shelf with holes: only the upper edge of a pot stands above it. */
const plank=(x0,x1,z)=>areas([square(x0,z-.32,x1,z-.18)],'#a98250',{w:.5})
const STERN=[[137,346],[146,348.5],[155,351],[163,353.5],[171,356]].map(q=>at(...q))
const longGarden=plant=>()=>{
  const out=[],table=(a,b,xs)=>{const z=x=>deckAt(x)+1.35;out.push(areas([[[a,z(a)-.3],[b,z(b)-.3],[b,z(b)-.45],[a,z(a)-.45]]],'#a98250',{w:.5}),many([a+.1,b-.1,...span(a+4,b-3,4)].map(x=>[[x,deckAt(x)],[x,z(x)-.4]]),{w:1.6,c:'#8a6234'}),xs.map((x,i)=>pot(x,z(x),plant,i)))}
  out.push(line([[1,deckAt(1)+.12],[24.7,deckAt(24)+.12]],{w:2.2,c:'#8b949a'}))
  table(benches[1][0],benches[1][1],row(130,460,15));table(benches[2][0],benches[2][1],row(567,790,10))
  out.push(plank(shelfX[0]-.5,shelfX.at(-1)+.5,17.05),many(span(4,24,4).map(x=>[[x,16.7],[x+.7,15.9]]),{w:1.4,c:'#8a6234'}),shelfX.map((x,i)=>pot(x,17.05,plant,i)))
  out.push(plank(1.1,4.9,15.45),[1.5,2.4,3.3,4.2].map((x,i)=>pot(x,15.45,plant,i)),line([STERN[0],STERN.at(-1)].map(([x,z])=>[x,z-.35]),{w:1.6,c:'#a98250'}),STERN.map(([x,z],i)=>pot(x,z,plant,i,.9)))
  return out
}
const crossGarden=plant=>(q,{z,wide,x})=>{
  const f=z('lowerDeck',x),out=[line([[-wide(f+.3)+.2,f+.12],[wide(f+.3)-.2,f+.12]],{w:2.2,c:'#8b949a'})]
  for(const [a,b,y0,y1] of benches)if(x>a&&x<b)out.push(areas([square(y0,f+.9,y1,f+1.05)],'#a98250',{w:.5}),many([[[y0+.15,f],[y0+.15,f+.9]],[[y1-.15,f],[y1-.15,f+.9]]],{w:1.8,c:'#8a6234'}))
  tables.forEach((t,k)=>t.rows.forEach(([y,xs],i)=>{if(xs.some(p=>Math.abs(p-x)<.45)&&Math.abs(y)<wide(f+1)-.3)out.push(pot(y,f+1.35,plant,i+k))}))
  if(x>shelfX[0]&&x<shelfX.at(-1))for(const s of [1,-1]){const y=s*(wide(17)-.5);out.push(areas([square(y-.55,16.73,y+.55,16.87)],'#a98250',{w:.5}),line([[y-s*.4,16.7],[y+s*.45,15.8]],{w:1.4,c:'#8a6234'}),pot(y,17.05,plant,1))}
  return out
}
const top=(x,y,plant,i)=>[ring(x,y,.36,{f:CLAY,w:.5}),ring(x,y,.25,{f:'#4d3a26',w:.3}),plant?areas(span(0,4,1).map(j=>{const a=j*1.257+i,c=Math.cos(a),s=Math.sin(a);return [[x,y],[x+.26*c-.12*s,y+.26*s+.12*c],[x+.5*c,y+.5*s],[x+.26*c+.12*s,y+.26*s-.12*c]]}),i%3?LEAF:PALE,{w:.3}):'']
const planGarden=plant=>()=>[benches.map(([a,b,y0,y1])=>box(a,y0,b,y1,'#e6cfa3',{w:.9})),[1,-1].map(s=>area([[gx(180)-.5,s*7.5],[24.6,s*7.5],...span(-24,-3,3).map(x=>[-x,s*(wallAt(-x)+.1)])],'#e6cfa3',{w:.9})),tables.map((t,k)=>t.rows.map(([y,xs],j)=>xs.map((x,i)=>top(x,y,plant,i*2+j+k))))]

/* ---- outside ---- */
const PORTS=[[320,347],[415,437],[562,584],[817,839]].map(([a])=>at(a,0)[0])
const stocks=[[117,265,338],[219,280,340],[372,293,356],[955,311,357],[1020,303,350]]
const swivels=()=>stocks.map(([px,a,b])=>{const [p,t]=at(px,a),f=at(px,b)[1];return [area([[p-.42,f],[p+.42,f],[p+.42,t],[p-.42,t]],'#8a6234',{w:.9}),many([[[p-.42,t-.5],[p+.42,t-.5]]],{w:1.3,c:IRON}),line([[p,t],[p,t+.5]],{w:1.4,c:IRON}),area([[p-1.4,t+.55],[p+1.4,t+.63],[p+1.5,t+.98],[p-1.4,t+1.05]],IRON,{w:.6}),line([[p-1.4,t+.8],[p-2.2,t+.6]],{w:1,c:IRON})]})
const LIGHTS=[8.2,13.3,17.9].map(x=>[x,lineAt(v.upperDeck,x)-.75])
const scuttles=()=>LIGHTS.map(([x,z])=>[box(x,z-1,x+1.4,z,'#8a6234',{w:.9}),many([[[x+.2,z-.8],[x+1.2,z-.2]],[[x+.2,z-.2],[x+1.2,z-.8]]],{w:.4})])
const over=()=>[part('swivels',swivels()),part('scuttles',scuttles())]
/** Badge on the quarter with three windows, after the draught. */
const badge=(o={},x0=0,z0=0)=>{
  const p=l=>l.map(q=>at(...q)).map(([x,z])=>[x-x0,z-z0]),shape=round(p([[179,320],[190,324],[202,331],[213,338],[221,344],[227,356],[225,363],[213,365],[204,374.5],[198,372],[174,356],[161,342],[157,333],[164,329],[173,326],[179,320]]),4)
  return [area(shape,GOLD,{w:1.2}),area(p([[163,331],[215,338.5],[223,361],[172,355.5]]),'#c98f3d',{w:.7}),windows(p([[167,335],[214,340.5],[221,359],[173,354]]),3,{f:WOOD,rows:2,cols:2}),carved(p([[162,330],[190,334],[217,339]]),2.4),carved(p([[170,356],[198,359],[224,362]]),2.4),volute(p([[161,335]])[0],.35,1.8,1,DEEP),volute(p([[203,371]])[0],.32,1.8,-1,DEEP),foliage(p([[172,328],[181,324],[197,331]]),.42),foliage(p([[182,360],[196,367],[210,364]]),.42)]
}
const headRails=[[[1064,314],[1080,320],[1100,318],[1130,308],[1158,292],[1170,276]],[[1066,328],[1085,330],[1105,326],[1140,313],[1164,296],[1174,281]]].map(curve)
const head=()=>[headFrame(v.cutwater,v.stem,{from:-1,f:'#c9a468',cheeks:[[[1070,350],[1110,338],[1140,326],[1160,308],[1177,284]],[[1070,367],[1110,355],[1140,340],[1158,326],[1178,300]]].map(curve),timbers:[[1103,318,336],[1122,311,331],[1142,302,322]].map(([x,a,b])=>[at(x,a),at(x,b)]),grating:[...[1086,1152].map(x=>at(x,0)[0]),headRails[1],headRails[0]],rails:headRails}),foliage(curve([[1096,348],[1125,339],[1150,322],[1170,302]]),.5)]
/** The figure of a woman that Bligh had painted in colours. */
const woman=([x,z]=at(1178,282),k=.62)=>[figure([x,z],k,{robe:'#3f6f94',arm:true}),many([[[x-.7*k,z+.1*k],[x+1*k,z+.3*k]]],{w:2.4*k,c:GOLD})]
function sternFace(){
  const half=z=>7.1-(z-20)*.13,q=(a,z)=>[a*half(z),z],out=[]
  out.push(area([...[15.9,17.5,20,23,25.4].map(z=>q(1,z)),...round([[4.2,26],[2,26.5],[0,26.7],[-2,26.5],[-4.2,26]],4),...[25.4,23,20,17.5,15.9].map(z=>q(-1,z))],WOOD,{w:1.5}))
  out.push(many(span(16.4,18.6,.75).map(z=>[q(-.98,z),q(.98,z)]),{w:.45,c:'#8b6a3c'}))
  for(const s of [1,-1])for(const [a,b] of [[.19,.48],[.57,.86]])out.push(windows([q(s*a,22.4),q(s*b,22.4),q(s*b,19.6),q(s*a,19.6)],1,{f:WOOD,rows:3,cols:3}))
  out.push(area([q(-.12,22.4),q(.12,22.4),q(.12,19.6),q(-.12,19.6)],'#a9773a',{w:.8}),[[19,3],[23,2.6]].map(([z,w])=>carved([q(-.99,z),[0,z+.25],q(.99,z)],w)),[1,-1].map(s=>[volute([s*4.9,24.4],.6,1.8,s,GOLD),foliage([[s*4,24.5],[s*2.2,24.9],[s*.4,24.8]],.5)]))
  out.push(part('sternPort',area([[-.75,16.2],[.75,16.2],[.75,18.4],[-.75,18.4]],'#3a2f26',{w:1.1})),line(round([[-6.2,25.5],[-3,26.4],[0,26.7],[3,26.4],[6.2,25.5]],5),{w:3.4,c:CAP}))
  return out
}
/* ---- inside ---- */
const slope=.384,sprit={x:78.2,z:20.7,slope}
const hatch=(decks,x0,x1,h,kind,id)=>({decks,x0,x1,h,kind,id})
const room=(id,deck,x0,x1,y0,y1,kind,name,more)=>({id,deck,x0,x1,y0,y1,kind,name,...more})
const L='lowerDeck',P='platform',Q='forePlatform'
const gun={long:5.4,k:.76,shot:4}
/** The iron hearth stands on the starboard side, so it has drawings of its own for section and plan. */
const stove={y0:-9.2,y1:-5.5,cross:(q,{z,x})=>{const f=z(L,x);return [box(-9.2,f,-5.5,f+.4,'#a65b41'),box(-9,f+.4,-5.7,f+3,IRON),box(-8.6,f+.8,-7.6,f+1.9,'#e07a32',{w:.6}),box(-7.2,f+.8,-6.1,f+1.9,'#5a5f62',{w:.6}),area(round([[-7.4,f+3],[-7.2,f+3.7],[-6.6,f+3.8],[-6,f+3.6],[-5.9,f+3]],3),'#b87333'),dots(span(-8.8,-5.9,.5).map(y=>[y,f+2.4]),{w:1.1,c:'#d8d4c8'})]},
  plan:()=>[box(70.4,-9.2,75.1,-5.5,'#a65b41'),box(70.8,-8.9,74.7,-5.8,IRON),ring(73.6,-6.6,.75,{f:'#b87333'}),ring(73.6,-8.1,.75,{f:'#b87333'}),ring(71.8,-7.3,.45,{f:'#5a5f62'})]}
export const spec={
  name:'Bounty',without:['pump','binnacle','lantern'],length:85,breadth:24.3,midship:44,water:10.6,reach:[2,81],stations:v.stations,bowRail:85.6,waleFrom:-2,
  box:{back:-11,front:97,top:33,high:108,head:150,left:250,end:32,cut:33,ruler:50},keel:[2.2,77.4,.95],stem:v.stem,post:v.post,stemThick:1.2,
  outline,rail:railAt,section:v.section,floor:v.floor,keelson:v.floor.map(([x,z])=>[x,z+.3]),keelsonDeep:1,thick:()=>.9,
  rows:{bottom:14},sheer:x=>railAt(x),
  wales:[{low:lines.waleLow,high:lines.waleHigh,planks:4},{low:by(lines.strake,-.35),high:by(lines.strake,.3),planks:1,rows:4,f:()=>'#6d4a2c'}],
  colours:()=>({wood:WOOD,bottom:'copper',wale:'#2b2724',seams:['#8b6a3c']}),
  mouldings:()=>[{z:by(lines.deck,-.05),w:2.6,c:CAP},{z:x=>railAt(x)-.12,w:3.4,c:CAP}],
  decks:[
    {id:P,line:v.platform,from:12.1,to:30.5,beam:.5,plank:.2,step:3,light:true},{id:Q,line:v.forePlatform,from:60.1,to:82,beam:.5,plank:.2,step:3,light:true},
    {id:L,line:v.lowerDeck,from:.4,to:84,beam:.85,plank:.22,step:5.2,half:v.outlines.lower},{id:'upperDeck',line:v.upperDeck,from:-8,to:84.6,beam:.6,plank:.22,step:4.2,f:'#f0ddb8'}],
  hatches:[
    hatch(['upperDeck'],1,6.4,1.9,'grate','skylights'),hatch(['upperDeck'],16,24.3,1.9,'grate','skylights'),hatch(['upperDeck'],27.6,31.9,2.9,'ladder'),hatch(['upperDeck'],41.8,50.4,3.4,'grate','mainHatch'),hatch(['upperDeck'],56.3,60.7,3.1,'grate','foreHatch'),
    hatch([L],25.2,28.5,2.2,'ladder'),hatch([L],41.8,51.3,3.5,'grate','mainHatch'),hatch([L],57.7,63.4,3.5,'grate','foreHatch'),hatch([L],65.8,69,2.2,'ladder'),
    hatch([P],18.6,22,1.5,'grate','fishHatch'),hatch([P],26.1,28.8,1.3,'grate','spiritHatch'),hatch([Q],63.7,66,1,'grate')],
  rooms:[
    room('magazine','floor',8,18.4,undefined,undefined,'powder','Magazine',{top:P,at:2.2,size:8}),room('fishRoom','floor',18.4,25.4,undefined,undefined,'casks','Fish',{top:P,at:2.4,size:8}),room('spiritRoom','floor',25.4,30.3,undefined,undefined,'spirit','Spirits',{top:P,at:2.4,size:8}),
    room('well','floor',30.4,36.9,-3.4,3.4,'well','Pump well',{top:L,at:-2.6}),room('hold','floor',37.1,71,undefined,undefined,'casks','Hold',{top:L,size:16}),
    room('breadRoom',P,1.4,12,undefined,undefined,'bread','Bread room',{top:L}),
    room('stewardRoom',P,12.1,15.1,3.4,99,'store','Steward',{size:9}),room('surgeonCabin',P,15.1,21.3,3.4,99,'cabin','Surgeon'),room('clerk',P,21.3,27.4,3.4,99,'cabin',["Captain's",'clerk']),room('botanist',P,27.4,33.6,3.4,99,'cabin',['Botanist','(Nelson)']),
    room('powderHatch',P,12.1,15.5,-3.4,-.8,'plain',['Scuttle to','magazine'],{size:7}),room('gunnerCabin',P,12.1,18.2,-99,-3.5,'cabin','Gunner'),room('captainStore',P,18.2,25.4,-99,-3.5,'store',["Captain's",'store room']),room('slops',P,25.4,30.5,-99,-3.8,'store','Slops'),
    room('blockRoom',Q,60.1,63,6.1,99,'store',['Block','room'],{size:7}),room('boatswainCabin',Q,63,69.6,5.2,99,'cabin',['Boatswain’s','cabin']),room('sailRoom',Q,69.6,82,5,99,'sails',['Sail','room']),
    room('pitchRoom',Q,60.1,63,-99,-6.1,'store',['Pitch','room'],{size:7}),room('carpenterCabin',Q,63,69.6,-99,-5.2,'cabin',['Carpenter’s','cabin']),room('carpenterStore',Q,69.6,82,-99,-5.2,'store',['Carpenter’s','store room']),
    room('boatswainStore',Q,72.4,82,0,5,'store',['Boatswain’s','store room']),room('gunnerStore',Q,72.4,82,-5.2,0,'store',['Gunner’s','store room']),
    room('garden',L,.6,24.8,undefined,undefined,'plain',undefined,{f:'#dbe6c4'}),
    room('master',L,24.9,31.9,5.1,99,'cabin',['Master','(Fryer)']),room('captainCabin',L,24.9,31.9,-99,-5,'cabin',['Captain','(Bligh)']),
    room('messPlace',L,31.9,41.6,-6.3,99,'plain',['Captain’s','mess place'],{at:6.5}),room('pantry',L,31.9,41.6,-99,-6.3,'store','Pantry'),
    room('mess',L,51.6,64.8,4.2,99,'mess',undefined,{both:true,open:'both'})],
  batteries:[{id:'waistGuns',deck:'upperDeck',ports:PORTS,empty:[PORTS[0],PORTS[3]],w:2.2,h:1.7,sill:.75,lid:false,racks:false,gun}],
  fixtures:[
    {id:'garden',at:12.4,near:12.3,deck:L,when:false,long:longGarden(true),cross:crossGarden(true),plan:planGarden(true)},{id:'garden',at:12.4,near:12.3,deck:L,when:true,long:longGarden(false),cross:crossGarden(false),plan:planGarden(false)},
    {id:'capstan',kind:'capstan',x:26.6,deck:'upperDeck',short:true},{id:'wheel',kind:'wheel',x:9.6,deck:'upperDeck',k:.9},{id:'tiller',kind:'tiller',x0:-4,x1:8,deck:'upperDeck',high:1.6},
    {id:'handPumps',kind:'handPumps',x:33.2,deck:'upperDeck'},{id:'windlass',kind:'windlass',x:66.2,deck:'upperDeck',half:5.9},{id:'bell',kind:'bell',x:68.6,deck:'upperDeck',k:.9},
    {id:'galley',kind:'stove',x:70.4,k:.73,deck:L,funnel:'upperDeck',at:72.7,near:2.4,...stove},
    {id:'topsailBitts',kind:'bitts',x:37.2,deck:'upperDeck',half:2.6,k:.4,h:3.2},{id:'topsailBitts',kind:'bitts',x:75.7,deck:'upperDeck',half:.8,k:.35,h:3}],
  plans:{
    upper:{name:'Upper deck',decks:['upperDeck'],boats:true,outside:true,half:v.outlines.upper,wall:.5,knees:false},
    lower:{name:'Lower deck with the garden',decks:[L],wall:.9},hold:{name:'Platforms and hold',decks:[P,Q],floor:true,half:v.outlines.hold,wall:.7,knees:false,masts:true}},
  boats:[{x:39,z:20.8,l:23,wide:6.75,y:0},{x:41,z:23.2,l:18,wide:5.2,y:0,f:'#d5c094'}],
  rig:v.rigged,sprit:{...sprit,low:v.spars.bowsprit,from:6,show:24,boom:v.spars.jibboom,boomFrom:22,yard:v.spars.spritsailYard,mainStay:[80,23],bob:[[22,86,9]],gammon:{f:[11.6],x:87.6,z:19.6},striker:0,heel:[sprit.x,sprit.z]},
  gaff:{feet:v.spars.gaff.feet,thick:6.5,up:.62,drop:4.8,clear:6.4},taff:-7,men:[[23,'upperDeck'],[55,'upperDeck'],[53,L]],
  rudder:{shape:[at(122,301),at(131,300),at(152,374),at(193,543),at(193,553),at(156,553),at(132,387),at(137,382),at(136,370),at(133,362)],wide:2,irons:[2.3,5.6,9.2,12.9]},marks:true,
  hawse:[at(1077,338)],anchor:{at:[80.6,17.6],long:8.6,cable:.45},cathead:[82.2,22.4],steps:[dx(778)-1],fenders:[],
  catheadSide:()=>[area([at(1050,318),at(1050,290),at(1060,290),at(1060,318)],'#a98250'),line([at(1050,297),at(1060,297)],{w:.9})],
  head,figure:()=>woman(),gallery:badge,sternFace,lanterns:()=>[],ensign:()=>british([-9.4,41],14,{red:true}),over,longOver:()=>'',
  headPlan:()=>[area([[84.6,.6],[94.4,.4],[94.4,-.4],[84.6,-.6]],'#c9a468'),[1,-1].map(s=>carved([[80.6,s*8.6],[84.6,s*5.4],[90,s*2.6],[94,s*.6]],2.6))],
  gallerPlan:()=>[1,-1].map(s=>area([[-1.2,s*8.2],[-.4,s*9.1],[3.6,s*9.7],[4.6,s*9.1]],GOLD,{w:.9}))}
export const ship=shipyard(spec)
/** Pots on their shelf, enlarged, with the holes that hold them. */
const potsPiece=()=>[areas([square(-3.2,-.32,3.2,-.1)],'#a98250',{w:1}),many([[[-3,-.1],[-3,-2]],[[3,-.1],[3,-2]]],{w:3.4,c:'#8a6234'}),areas([square(-3.6,-2.3,3.6,-2)],'#c9a874',{w:.8}),line([[-3.6,-1.96],[3.6,-1.96]],{w:3,c:'#8b949a'}),[-2.2,-1.1,0,1.1,2.2].map((x,i)=>pot(x,.12,i!==4,i,1.25))]
export const enlarged=()=>fittings(spec,[['pots','garden','Breadfruit pots in their rack · Töpfe im Gestell',[-2,2],-2.4,potsPiece(),7.4,3.4],['badge','gallery','Badge on the quarter · Seitentasche',[-1,1],-.6,badge({},1.8,15.4),7.2,6],['woman','figurehead','Figurehead · Galionsfigur',[-1,1],-3.6,woman([0,0],.62),4,2.7],gunPiece(ship,spec.batteries[0],'Four-pounder · Vierpfünder')])
