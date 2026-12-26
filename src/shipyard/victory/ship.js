import {INK,IRON,FINE,line,area,areas,many,box,ring,span,dots,square,rope} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {RED} from '../../resolution/pen.js'
import {shipyard} from '../draw.js'
import {balusters,british,crowned,DEEP,figure,foliage,GOLD,headFrame,rail as carved,tier,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'

/** HMS Victory for the drawings in ../draw.js. o.alt shows her as built in 1765, otherwise as she fought at Trafalgar in 1805. */
const {gunDeck,middleDeck,upperDeck,quarterDeck,forecastle,poop,orlop,floor,lines,masts}=v
const at=(l,by)=>x=>lineAt(l,x)+by
const OCHRE='#dcae5c',BLACK='#2b2724'
/** After edge of the stern at a height, and the fore end of the quarter gallery. */
const sternX=z=>{const c=v.counter;for(let i=1;i<c.length;i++)if(z<=c[i][1])return c[i-1][0]+(c[i][0]-c[i-1][0])*(z-c[i-1][1])/(c[i][1]-c[i-1][1]);return c.at(-1)[0]}
const aft=z=>sternX(z)+.35,fore=z=>8.6-Math.max(0,z-37)*.13
const bowTop=[[v.beak,v.railAt(v.beak-.1)],[v.beak+.2,lineAt(upperDeck,v.beak)+.6],[v.stem[0][0]-.5,lineAt(upperDeck,185)+1.5]]
const outline=()=>[...v.counter,...span(-14,v.beak-.2,.9).map(x=>[x,v.railAt(x)]),...bowTop,...v.stem,[v.stem.at(-1)[0],0],[v.post[0][0],0]]
const slope=.5,sprit={x:v.stem[0][0]-13,z:lineAt(middleDeck,174)+4.4}

const TIERS=[[36.4,42.4,'ward'],[43.8,49.4,'admiral'],[50.6,55.2,'captain']]
function gallery(o){
  const out=[]
  const drop=[[aft(36.2),36.2],[fore(36.2),36.2],[7,34.4],[5.4,32.2],[3.4,30.6],[1.2,30],[-2.4,31.6],[-6.6,34.2]]
  out.push(area(round(drop,2),o.alt?'#c9a468':BLACK,{w:1.1}),many([round([[fore(36),35.4],[2,34.2],[-7.4,35.2]],4),round([[6,33],[1,32.2],[-5,33.4]],4)],{w:.9,c:GOLD}),volute([2.4,31.3],.7,2,-1,GOLD))
  TIERS.forEach(([a,b],i)=>{
    const open=o.alt&&i<2
    out.push(area(tier(aft,fore,a-1.3,a),o.alt?'#7892a8':BLACK,{w:.9}),windows(tier(aft,fore,a+(open?1.9:.2),b),i===2?4:5,{f:o.alt?'#d9b878':OCHRE,rows:4,cols:3,pilaster:o.alt?GOLD:OCHRE}))
    if(open)out.push(balusters([[aft(a+2)-1.1,a+2],[fore(a+2)+.7,a+2],[fore(a)+.7,a],[aft(a)-1.1,a]],22))
    out.push(line([[aft(b),b+.15],[fore(b)+.5,b+.15]],{w:3.4,c:INK}),line([[aft(b),b+.15],[fore(b)+.5,b+.15]],{w:2,c:GOLD}))
    if(o.alt)out.push(foliage([[fore(a)-.4,a-.7],[-2,a-.9],[aft(a)+.4,a-.7]],.75))
  })
  const roof=[[aft(55.4),55.4],[fore(55.4)+.3,55.4],[5,56.4],[1,57.2],[aft(57.4)+.5,57.4]]
  out.push(area(round(roof,2),o.alt?'#c9a468':BLACK,{w:1}),many([round([[5,55.9],[0,56.6],[-12,56.6]],4)],{w:.8,c:GOLD}))
  if(o.alt)out.push(foliage([[5.4,56],[1,57.8],[-6,58.6],[-14,58.6]],1),volute([5.6,56.6],.9,2,1,GOLD))
  return out
}
/** The stern seen from behind, with windows in three rows. Open walks with balusters stand before two of them in 1765. */
function sternFace(o){
  const h=z=>lineAt([[30,17.8],[35,18],[36.4,17.6],[42.4,16.4],[49.4,14.9],[55.2,13.5],[59,12.4]],z),q=(a,b)=>[[-h(b),b],[h(b),b],[h(a),a],[-h(a),a]],out=[]
  const face=[[-17.6,31.4],[-h(36),36],[-h(42),42],[-h(49),49],[-h(55.2),55.2]],crown=[[-13.6,55.4],[-12.9,57.6],[-8,59.2],[-3.5,60.4],[0,60.8]],mirror=l=>l.map(([y,z])=>[-y,z]).reverse()
  const half=[...face,...round(crown,4)]
  out.push(area([...half,...mirror(half),[14,30.2],[-14,30.2]],o.alt?'#d9b878':BLACK,{w:1.6}))
  TIERS.forEach(([a,b],i)=>{
    const open=o.alt&&i<2
    out.push(windows(q(a+(open?1.9:.3),b),9,{f:o.alt?'#e0c48c':OCHRE,cols:3,rows:4,pilaster:o.alt?GOLD:'#e6c27a'}))
    if(open)out.push(balusters(q(a,a+2),44))
    out.push(line([[-h(b)-.3,b+.2],[h(b)+.3,b+.2]],{w:3.6,c:INK}),line([[-h(b)-.3,b+.2],[h(b)+.3,b+.2]],{w:2.2,c:GOLD}))
    if(o.alt)out.push(foliage([[-h(a)+1,a-.7],[-6,a-.9],[0,a-.6]],.8),foliage([[h(a)-1,a-.7],[6,a-.9],[0,a-.6]],.8))
  })
  // Name of the ship on the counter, chase ports and taffrail.
  out.push(`<text x="0" y="-338" text-anchor="middle" font-size="30" letter-spacing="6" fill="${o.alt?INK:'#e6c27a'}" font-family="Georgia,'Times New Roman',serif">VICTORY</text>`)
  out.push([5.4,-5.4].map(y=>[box(y-1.7,31.2,y+1.7,32.9,'#1d1713',{w:1.1})]))
  out.push(line(round([...crown,...mirror(crown)],4),{w:4.4,c:INK}),line(round([...crown,...mirror(crown)],4),{w:2.8,c:GOLD}))
  if(o.alt)out.push([1,-1].map(s=>[figure([s*9,57],.75,{robe:'#5d87a1',arm:false}),foliage([[s*12,56.6],[s*6.5,58.4],[s*2.4,59.4]],1.1)]),crowned([0,58.2],1.05))
  else out.push(foliage([[-11.4,57],[-6,58.2],[-1.6,58.9]],.8),foliage([[11.4,57],[6,58.2],[1.6,58.9]],.8),ring(0,58.5,.9,{f:GOLD}),many([[[-.55,58.1],[-.2,59]],[[0,58],[0,59.1]],[[.55,58.1],[.2,59]]],{w:1.1,c:'#fbf8f0'}))
  return out
}
const lanterns=()=>[[-17.6,58.2,1.7],[-16.2,59.6,2],[-14.8,58.2,1.7]]
const railsUp=[
  [[172,45.6],[175,42.6],[180,41.2],[187,41.4],[194,42.8],[200,45.2],[203.4,48.4]],
  [[173,41],[178,38.6],[184,37.8],[192,38.8],[199,41.6],[203.6,45.4]],
  [[176,37.2],[182,35],[189,35],[196,37.2],[202,41.2]]]
function head(o){
  const gold=o.alt?GOLD:'#e0b45a'
  return [headFrame(v.cutwater,v.stem.filter(p=>p[1]<41),{from:-1,f:o.alt?'#c9a468':'#7a5d3a',cheeks:[[[184,31.2],[191,32],[198,34.6],[203.4,39.4]],[[184,27.6],[191,28.2],[198,31.2],[204,36.8]]],timbers:[[[180,41],[180.6,35.2]],[[186.5,41.2],[187,34.8]],[[192.5,42.4],[193,36]],[[198,44.2],[198.4,38.6]]],grating:[174,199,[[172,42.4],[180,38.2],[188,38],[199,41.8]],[[172,45],[180,41],[188,41.4],[199,44.6]]],rails:railsUp}),
    foliage([[186,33.4],[193,34.2],[199,37.2],[203,41.6]],o.alt?1.1:.7,gold),area([[182,38.4],[186.6,38.4],[186.6,41],[182,41]],'#c9a468',{w:.8}),many([[[183,38.4],[183,41]],[[185.4,38.4],[185.4,41]]],{w:.7,c:DEEP})]
}
/** 1765: a large carved group under a bust of the king. 1805: the royal arms between a sailor and a marine. */
function figureOn(o){
  if(o.alt)return [figure([204.6,49.4],1.35,{robe:'#5d87a1',helmet:true}),figure([199.4,45.2],.95,{robe:'#c9a24a',arm:false}),foliage([[196.4,42],[199.6,43],[203,45],[206.6,49.6]],1.3),volute([206,44.6],1.1,2,1,DEEP)]
  return figureAt(204.8,47.6)
}
const figureAt=(x,z)=>[crowned([x,z],1.45),figure([x-2.8,z-1.4],.72,{robe:'#2a4a86',arm:true}),line([[x-2.6,z-4.6],[x-.8,z-3.8]],{w:3,c:DEEP}),volute([x+.6,z-4.8],1,2,1,DEEP)]
const cathead=[174.6,49.2]
export const spec={
  name:'HMS Victory',length:v.stem[0][0]+.2,breadth:v.recorded.breadth,midship:88,water:21,reach:[1,176],stations:v.stations,bowRail:v.beak-.3,waleFrom:-1,
  box:{back:-19,front:206,top:66,high:216,head:310,end:66},keel:[-2.6,173.2,3],stem:v.stem,post:v.post,stemThick:2,
  outline,rail:v.railAt,section:v.section,floor,keelson:floor.map(([x,z])=>[x,z+.4]),keelsonDeep:1.7,thick:z=>2.15-1.1*Math.min(1,Math.max(0,(z-16)/30)),
  rows:{bottom:24},sheer:lines.sheer,
  wales:[{low:lines.waleLow,high:lines.waleHigh,planks:5},{low:at(lines.middle,-1.5),high:at(lines.middle,1.5),planks:3,rows:5},{low:at(lines.channel,-1.1),high:at(lines.channel,1.1),planks:2,rows:4}],
  colours:o=>o.alt?{wood:'#d9ab62',bottom:'white',wale:BLACK,lid:RED,bands:[[at(lines.sheer,.6),x=>v.railAt(x)+2,'#4d7396']],upperSeam:'#a07d48',shut:'#d9ab62'}:
    {wood:BLACK,bottom:'copper',wale:BLACK,lid:RED,seam:'#5d554c',seams:['#5d554c','#5d554c'],upperSeam:'#5d554c',shut:BLACK,bands:[[lines.waleHigh,at(lines.middle,-1.5),OCHRE],[at(lines.middle,1.5),at(lines.channel,-1.1),OCHRE],[at(lines.channel,1.1),lines.sheer,OCHRE]]},
  mouldings:o=>[{z:lines.sheer,w:3.2,c:o.alt?'#7a5a35':BLACK},{z:x=>v.railAt(x)-.5,w:4,c:o.alt?'#7a5a35':BLACK},{z:x=>v.railAt(x)-2,w:1.6,c:o.alt?'#7a5a35':'#5d554c',to:80}],
  decoration:o=>o.alt?[foliage(span(-12,34,2).map(x=>[x,v.railAt(x)-2.7]),1.1),foliage(span(40,78,2).map(x=>[x,v.railAt(x)-1.6]),.8),foliage(span(142,170,2).map(x=>[x,v.railAt(x)-1.6]),.8)]:'',
  decks:[
    {id:'orlop',line:orlop,from:14,to:171,beam:1,plank:.25,light:true},
    {id:'gunDeck',line:gunDeck,from:-1.5,to:185.5,beam:1.4,plank:.35,step:5,half:v.outlines.gun},
    {id:'middleDeck',line:middleDeck,from:-6.5,to:185.8,beam:1.2,plank:.3,step:5,half:v.outlines.middle,f:'#f0ddb8'},
    {id:'upperDeck',line:upperDeck,from:-9.8,to:185.6,beam:1.05,plank:.3,step:4.6,half:v.outlines.upper},
    {id:'quarterDeck',line:quarterDeck,from:-12.2,to:81,beam:.85,plank:.25,step:4.2,half:[...v.outlines.upper.filter(p=>p[0]<171).map(([x,h])=>[x-1.4,h*.965]),[v.beak,14.4]],f:'#f0ddb8'},
    {id:'forecastle',line:forecastle,from:140.5,to:v.beak,beam:.85,plank:.25,step:4.2},
    {id:'poop',line:poop,from:-14.2,to:36.4,beam:.6,plank:.22,step:3.4,light:true,half:[[-14.4,12.2],[0,14],[20,15.6],[36.6,16.6]]}],
  hatches:[
    {id:'mainHatch',decks:['orlop','gunDeck','middleDeck','upperDeck'],x0:87.2,x1:97.6,h:4.6,kind:'grate'},{id:'mainHatch',decks:['middleDeck','upperDeck'],x0:99.4,x1:105.4,h:4.4,kind:'ladder'},
    {id:'foreHatch',decks:['orlop','gunDeck','middleDeck','upperDeck'],x0:127.4,x1:132.8,h:3.6,kind:'grate'},{decks:['gunDeck','middleDeck','upperDeck'],x0:118.6,x1:124.6,h:3.4,kind:'ladder'},
    {decks:['gunDeck','middleDeck','upperDeck'],x0:58.4,x1:64.8,h:3.4,kind:'ladder'},{decks:['gunDeck','middleDeck'],x0:33.6,x1:40.2,h:3.4,kind:'ladder'},{decks:['orlop','gunDeck'],x0:70.4,x1:74.8,h:3.2,kind:'grate'},
    {decks:['quarterDeck'],x0:62.2,x1:67.6,h:3,kind:'ladder'},{decks:['quarterDeck'],x0:42,x1:47.4,h:2.4,kind:'grate'},{decks:['poop'],x0:8,x1:15,h:2.6,kind:'grate'},{decks:['forecastle'],x0:153.6,x1:158.6,h:2.2,kind:'grate'}],
  rooms:[
    {id:'breadRoom',deck:'floor',top:'orlop',x0:12,x1:33,kind:'bread',name:'Bread room',size:14},{id:'fishRoom',deck:'floor',top:'orlop',x0:33,x1:41,kind:'casks',f:'#cfdfe4',name:['Fish','room']},{id:'spiritRoom',deck:'floor',top:'orlop',x0:41,x1:52,kind:'spirit',name:['Spirit','room']},
    {id:'hold',deck:'floor',top:'orlop',x0:52,x1:69.5,kind:'casks'},{id:'shotLocker',deck:'floor',x0:69.5,x1:73.4,kind:'shot',y0:-3.4,y1:3.4},{id:'well',deck:'floor',top:'orlop',x0:73.4,x1:86,kind:'well',y0:-5,y1:5,name:'Well',at:-3.9},{id:'hold',deck:'floor',top:'orlop',x0:86.6,x1:139,kind:'casks',name:'Hold',size:18},
    {id:'magazine',deck:'floor',top:'orlop',x0:139,x1:162,kind:'powder',name:'Grand magazine',size:13},{id:'lightRoom',deck:'floor',top:'orlop',x0:162,x1:167,kind:'light',y0:-4,y1:4},
    {id:'cockpit',deck:'orlop',x0:24.6,x1:55.8,y0:-7,y1:7,kind:'plain',f:'#efe3cb',open:'fore'},{id:'orlopCabins',deck:'orlop',x0:24.6,x1:55.8,y0:7.4,y1:99,kind:'cabin',name:["Midshipmen's","berths"]},{id:'surgeon',deck:'orlop',x0:24.6,x1:33.4,y0:-99,y1:-7.4,kind:'surgeon',name:['Dispensary']},{id:'orlopCabins',deck:'orlop',x0:33.4,x1:55.8,y0:-99,y1:-7.4,kind:'cabin',name:['Purser and','surgeon']},
    {id:'cables',deck:'orlop',x0:76,x1:126,y0:6.4,y1:99,both:true,kind:'cables',name:'Cable tier',open:'both'},{id:'orlopStores',deck:'orlop',x0:129.5,x1:151,y0:11.5,y1:99,both:true,kind:'store',name:['Sail room']},{id:'orlopStores',deck:'orlop',x0:151,x1:169,y0:4.4,y1:99,both:true,kind:'store',name:["Boatswain and","carpenter"]},
    {id:'gunroom',deck:'gunDeck',x0:-1,x1:15.5,kind:'store',open:'both'},{id:'manger',deck:'gunDeck',x0:172.6,x1:185,kind:'pens',name:'Manger'},
    {id:'wardroom',deck:'middleDeck',x0:-6,x1:26,kind:'ward',name:'Wardroom',size:14},{id:'galley',deck:'middleDeck',x0:138.6,x1:153.4,y0:-7.2,y1:7.2,kind:'galley',open:'both'},{id:'mess',deck:'middleDeck',x0:67,x1:85.5,kind:'mess',y0:6,y1:99,both:true,open:'both'},
    {id:'greatCabin',deck:'upperDeck',x0:-9,x1:17.8,kind:'great',hides:true,name:["Nelson's","great cabin"],size:13},{id:'diningCabin',deck:'upperDeck',x0:17.8,x1:38,kind:'great',f:'#dde4d3',hides:true,table:22.8,at:7.4,name:['Dining cabin']},{id:'bedPlace',deck:'upperDeck',x0:38,x1:56.6,y0:4.6,y1:99,kind:'cabin',hides:true,name:['Bed place']},{id:'steerage',deck:'upperDeck',x0:38,x1:56.6,y0:-99,y1:4.6,kind:'steerage',hides:true,name:['Steerage']},
    {id:'sickBerth',deck:'upperDeck',x0:166,x1:183,kind:'cabin',y0:-99,y1:-4,name:['Sick berth'],when:false},
    {id:'captainCabin',deck:'quarterDeck',x0:-11.4,x1:21,kind:'great',f:'#d5e0ea',name:["Hardy's cabin"],size:13}],
  batteries:[
    {id:'lowerGuns',deck:'gunDeck',ports:v.lowerPorts,w:3.4,h:2.9,sill:2.4,gun:{long:9.5,k:1.55,shot:32}},
    {id:'middleGuns',deck:'middleDeck',ports:v.middlePorts,w:3.1,h:2.75,sill:2.1,gun:{long:9.5,k:1.42,shot:24}},
    {id:'upperGuns',deck:'upperDeck',ports:v.upperPorts,w:2.8,h:2.6,sill:1.9,gun:{long:9,k:1.2,shot:12}},
    {id:'quarterGuns',deck:'quarterDeck',ports:v.quarterPorts,w:2.6,h:2.4,sill:1.4,lid:false,racks:false,gun:{long:7.5,k:1.12,shot:12}},
    {id:'carronades',deck:'forecastle',ports:[150],w:3.6,h:3,sill:1.1,lid:false,racks:false,when:false,gun:{long:5.2,k:1.7,carronade:true}},{id:'foreGuns',deck:'forecastle',ports:[161],w:2.6,h:2.2,sill:1.2,lid:false,racks:false,gun:{long:8.5,k:1.12,shot:12}}],
  fixtures:[
    {id:'capstan',kind:'capstan',x:50.4,deck:'gunDeck',up:'middleDeck'},{id:'capstan',kind:'capstan',x:113.4,deck:'gunDeck',up:'middleDeck',foot:'orlop',short:true},
    {id:'wheel',kind:'wheel',x:33.6,deck:'quarterDeck',k:1.3},{id:'binnacle',kind:'binnacle',x:38.4,deck:'quarterDeck'},{id:'tiller',kind:'tiller',x0:-1.6,x1:27,deck:'gunDeck',high:5,wheel:{x:33.6,deck:'quarterDeck'}},
    {id:'chainPumps',kind:'chainPumps',x:76.6,deck:'gunDeck'},{id:'handPumps',kind:'handPumps',x:84.6,deck:'gunDeck'},{id:'galley',kind:'stove',x:141,k:1.35,wide:9,deck:'middleDeck',funnel:'forecastle'},
    {id:'bitts',kind:'bitts',x:139.4,deck:'gunDeck',half:4,k:.8,h:4.6},{id:'bitts',kind:'bitts',x:150.6,deck:'gunDeck',half:4,k:.8,h:4.6},{id:'bell',kind:'bell',x:141.8,deck:'forecastle'},
    {id:'nelson',kind:'nelson',x:48,at:54,near:9,deck:'orlop',when:false,long:(q,{z})=>{const f=z('orlop',52);return [area(round([[48,f+.5],[49.2,f+1.9],[50,f+2.1],[51,f+1.1],[54.4,f+.8],[55,f+.5]],3),'#efe6d0',{w:.7}),ring(49.5,f+2.4,.4,{f:'#e3b98a',w:.7}),line([[52,f+5.9],[52,f+5]],{w:.7}),area([[51.6,f+4.1],[52.4,f+4.1],[52.3,f+5],[51.7,f+5]],'#f7c55a',{w:.6}),many([.6,1,1.4].map(r=>[[52-r,f+4.4-r*.5],[52-r*1.5,f+4.2-r*.7]]),{w:.4,c:'#c98a1b'})]},cross:(q,{z,x,wide})=>{const f=z('orlop',x),e=wide(f+1);return [area(round([[e-6.4,f+.4],[e-6,f+1],[e-3,f+1.2],[e-1.4,f+2],[e-1,f+.4]],3),'#efe6d0',{w:.7}),ring(e-1.7,f+2.4,.4,{f:'#e3b98a',w:.7})]},plan:()=>[area(square(47.6,8,54,10.4),'#efe6d0',{w:.7}),ring(48.6,9.2,.45,{f:'#e3b98a',w:.7})]}],
  plans:{
    quarter:{name:'Quarterdeck, poop and forecastle',decks:['quarterDeck','forecastle'],waist:'upperDeck',boats:true,outside:true,half:[[-12.6,12.8],...v.outlines.upper.filter(p=>p[0]<170).map(([x,h])=>[x-1.4,h]),[v.beak-1,15.2],[v.beak,14.8]],wall:1.1},
    upper:{name:'Upper gun deck',decks:['upperDeck']},middle:{name:'Middle gun deck',decks:['middleDeck']},lower:{name:'Lower gun deck',decks:['gunDeck'],wall:2.1},orlop:{name:'Orlop',decks:['orlop'],half:v.outlines.orlop.map(([x,h],i)=>[x,h]),wall:2.1,knees:false},
    hold:{name:'Hold',decks:[],below:'orlop',floor:true,half:v.outlines.orlop.map(([x,h])=>[x,Math.max(.4,h-3)]),wall:1,knees:false}},
  boats:[{x:92,z:47.4,l:34,wide:9.4,y:0},{x:96,z:50.4,l:28,wide:8,y:0,f:'#d5c094'},{x:106,z:47.4,l:25,wide:6.4,y:-8.2,f:'#e0d0a8'}],
  rig:v.rigged,sprit:{...sprit,slope,low:v.spars.bowsprit,from:7,show:46,boom:v.spars.jibboom,boomFrom:47,yard:v.spars.spritsailYard,mainStay:[172,47.6],bob:[[52,203.6,33.6],[60,204.6,36.8]],gammon:{f:[31],x:199,z:40},striker:0,heel:[sprit.x,sprit.z]},
  gaff:{feet:50,thick:13,up:.66,clear:8},taff:-14,men:[[60,'quarterDeck'],[108,'upperDeck'],[66,'middleDeck'],[84,'gunDeck'],[64,'orlop']],
  rudder:{shape:[[-.6,33],[v.post[1][0]+.1,29.6],[v.post[0][0]-.2,-3],[v.post[0][0]-7.4,-3],[v.post[0][0]-7,9],[v.post[0][0]-6.4,17],[-3.4,26],[-2.6,33]],wide:3.6,irons:[3,8.6,14.2,19.6,25]},
  hawse:[[180.4,30.2],[183.4,30.6]],anchor:{at:[168,46],long:20,cable:.8},cathead,steps:[84.6],fenders:[91,94,107.4,123.6],
  catheadSide:()=>[area([[170,45],[173.8,50.2],[175.6,50.6],[176.4,48.8],[174,47],[171.8,43.6]],'#a98250'),line([[174,50.2],[174.4,48.4],[176.4,48.8]],{w:.9}),dots([[172.4,46.6],[173.8,48.6]],{w:2.2})],
  head,figure:figureOn,gallery,sternFace,lanterns,ensign:o=>british([-16.4,85],30,{joined:!o.alt}),
  headPlan:p=>[area([[185,1.4],[205,.7],[205,-.7],[185,-1.4]],'#c9a468'),[1,-1].map(s=>[carved([[171,s*14],[180,s*9.6],[192,s*5],[204,s*1.4]],3),many(span(176,200,.8).map(x=>[[x,s*1.2],[x,s*Math.max(1.4,lineAt([[171,13.4],[180,9],[192,4.6],[204,1.2]],x))]]),{w:.6,c:DEEP}),box(180,s*3.4,184,s*6.4,'#c9a468',{w:.8}),ring(182,s*4.9,.7,{f:INK})])],
  gallerPlan:(p,o)=>[1,-1].map(s=>area([[-15.4,s*11],[-14.4,s*13.6],[-10,s*16.6],[2,s*17.8],[7.6,s*16.4],[7.6,s*14.6],[-12.4,s*12]],o.alt?'#d9b878':'#4a4038',{w:1})),
  bowFace:(r,o)=>[[1,-1].map(s=>[carved([[r+s*14,45],[r+s*8,41.6],[r+s*3.6,42.6],[r+s*1.2,47.4]],3.4),carved([[r+s*13.4,40.4],[r+s*7,37.4],[r+s*3,38.6],[r+s*1,44]],3.4),carved([[r+s*11,36.4],[r+s*6,34],[r+s*2.6,35.4],[r+s*.9,41]],3)]),o.alt?figure([r-.3,49.6],1.25,{robe:'#5d87a1',helmet:true}):crowned([r,48],1.7),o.alt?'':[-3,3].map(y=>figure([r+y,46.6],.75,{robe:y<0?'#2a4a86':'#a8452f',arm:false}))]}
export const ship=shipyard(spec)
const gun=id=>spec.batteries.find(b=>b.id===id)
export const enlarged=()=>fittings(spec,[gunPiece(ship,gun('lowerGuns'),'32-pounder · 32-Pfünder'),gunPiece(ship,gun('carronades'),'68-pounder carronade · 68-Pfünder-Karronade'),['arms','figurehead','Figurehead of 1805 · Galionsfigur von 1805',[-3,3],-4.6,figureAt(0,0),8,6]])
