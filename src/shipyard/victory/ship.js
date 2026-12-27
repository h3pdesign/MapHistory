import {INK,IRON,FINE,clip,line,area,areas,many,part,box,ring,span,dots,square,rope} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {RED} from '../../resolution/pen.js'
import {shipyard} from '../draw.js'
import {balusters,british,DEEP,figure,foliage,GOLD,headFrame,rail as carved,tier,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'
import {BLACK,OCHRE,sternX} from './carving.js'
import * as carving from './carving.js'

/** HMS Victory for the drawings in ../draw.js. o.alt shows her as built in 1765, otherwise as she fought at Trafalgar in 1805. */
const {gunDeck,middleDeck,upperDeck,quarterDeck,forecastle,poop,orlop,floor,lines,masts}=v
const at=(l,by)=>x=>lineAt(l,x)+by
/** After edge of the gallery at a height, and its fore end. */
const aft=z=>sternX(z)+.35,fore=z=>8.6-Math.max(0,z-37)*.13
const bowTop=[[v.beak,v.railAt(v.beak-.1)],[v.beak+.2,lineAt(upperDeck,v.beak)+.6],[v.stem[0][0]-.5,lineAt(upperDeck,185)+1.5]]
const outline=()=>[...v.counter,...span(-14,v.beak-.2,.9).map(x=>[x,v.railAt(x)]),...bowTop,...v.stem,[v.stem.at(-1)[0],0],[v.post[0][0],0]]
const slope=.5,sprit={x:v.stem[0][0]-13,z:lineAt(middleDeck,174)+4.4}

const TIERS=[[36.4,42.4,'ward'],[43.8,49.4,'admiral'],[50.6,55.2,'captain']]
/** Quarter gallery of 1765, with open walks before two rows of windows. */
function gallery(o){
  if(!o.alt)return carving.gallery()
  const out=[],drop=[[aft(36.2),36.2],[fore(36.2),36.2],[7,34.4],[5.4,32.2],[3.4,30.6],[1.2,30],[-2.4,31.6],[-6.6,34.2]]
  out.push(area(round(drop,2),'#c9a468',{w:1.1}),many([round([[fore(36),35.4],[2,34.2],[-7.4,35.2]],4),round([[6,33],[1,32.2],[-5,33.4]],4)],{w:.9,c:DEEP}),foliage([[4.8,32.8],[1.4,31.4],[-2.4,32.6]],.8),volute([2.4,30.9],.6,2,-1,DEEP))
  out.push(area([[aft(55.4),55.4],[fore(55.4),55.4],[fore(35.1),35.1],[aft(35.1),35.1]],'#7892a8',{w:.9}))
  TIERS.forEach(([a,b],i)=>{
    const open=i<2
    out.push(windows(tier(aft,fore,a+(open?1.9:.2),b),i===2?4:5,{f:'#d9b878',rows:4,cols:3,pilaster:GOLD}))
    if(open)out.push(balusters([[aft(a+2),a+2],[fore(a+2)+.7,a+2],[fore(a)+.7,a],[aft(a),a]],22))
    out.push(line([[aft(b),b+.15],[fore(b)+.5,b+.15]],{w:3.4,c:INK}),line([[aft(b),b+.15],[fore(b)+.5,b+.15]],{w:2,c:GOLD}),foliage([[fore(a)-.4,a-.7],[-2,a-.9],[aft(a)+.4,a-.7]],.75))
  })
  const roof=[[aft(55.4),55.4],[fore(55.4)+.3,55.4],[5,56.4],[1,57.2],[aft(57.4)+.5,57.4]]
  out.push(area(round(roof,2),'#c9a468',{w:1}),foliage([[5.4,56],[1,57.8],[-6,58.6],[-13.4,58.4]],1),volute([5.6,56.6],.9,2,1,DEEP),carving.quarterPiece('#7892a8',GOLD))
  return out
}
/** The stern of 1765 from behind: open walks with balusters before two of the three rows of windows. */
function sternFace(o){
  if(!o.alt)return carving.stern()
  const h=z=>lineAt([[30,17.8],[35,18],[36.4,17.6],[42.4,16.4],[49.4,14.9],[55.2,13.5],[59,12.4]],z),q=(a,b)=>[[-h(b),b],[h(b),b],[h(a),a],[-h(a),a]],out=[]
  const face=[[-17.6,31.4],[-h(36),36],[-h(42),42],[-h(49),49],[-h(55.2),55.2]],crown=[[-13.6,55.4],[-12.9,57.6],[-8,59.2],[-3.5,60.4],[0,60.8]],mirror=l=>l.map(([y,z])=>[-y,z]).reverse()
  const half=[...face,...round(crown,4)]
  out.push(area([...half,...mirror(half),[14,30.2],[-14,30.2]],'#d9b878',{w:1.6}))
  TIERS.forEach(([a,b],i)=>{
    const open=i<2
    out.push(windows(q(a+(open?1.9:.3),b),9,{f:'#e0c48c',cols:3,rows:4,pilaster:GOLD}))
    if(open)out.push(balusters(q(a,a+2),44))
    out.push(line([[-h(b)-.3,b+.2],[h(b)+.3,b+.2]],{w:3.6,c:INK}),line([[-h(b)-.3,b+.2],[h(b)+.3,b+.2]],{w:2.2,c:GOLD}),foliage([[-h(a)+1,a-.7],[-6,a-.9],[0,a-.6]],.8),foliage([[h(a)-1,a-.7],[6,a-.9],[0,a-.6]],.8))
  })
  out.push(`<text x="0" y="-338" text-anchor="middle" font-size="30" letter-spacing="6" fill="${INK}" font-family="Georgia,'Times New Roman',serif">VICTORY</text>`)
  out.push([5.4,-5.4].map(y=>[box(y-1.7,31.2,y+1.7,32.9,'#1d1713',{w:1.1})]))
  out.push(line(round([...crown,...mirror(crown)],4),{w:4.4,c:INK}),line(round([...crown,...mirror(crown)],4),{w:2.8,c:GOLD}))
  out.push([1,-1].map(s=>[figure([s*9,57],.75,{robe:'#5d87a1',arm:false}),foliage([[s*12,56.6],[s*6.5,58.4],[s*2.4,59.4]],1.1)]),carving.oldArms([0,58.2],.8))
  return out
}
// The bracket of a lantern ends 1.2 further forward and 1.6 lower than its foot, times its size.
const lanterns=()=>[[-16.8,60.6,2],[-14.9,59.7,1.6]]
const railsUp=[
  [[172,45.6],[175,42.6],[180,41.2],[187,41.4],[194,42.8],[200,45.2],[203.4,48.4]],
  [[173,41],[178,38.6],[184,37.8],[192,38.8],[199,41.6],[203.6,45.4]],
  [[176,37.2],[182,35],[189,35],[196,37.2],[202,41.2]]]
function head(o){
  const cheeks=[[[184,31.2],[191,32],[198,34.6],[203.4,39.4]],[[184,27.6],[191,28.2],[198,31.2],[204,36.8]]],timbers=[[[180,41],[180.6,35.2]],[[186.5,41.2],[187,34.8]],[[192.5,42.4],[193,36]],[[198,44.2],[198.4,38.6]]]
  const stem=v.stem.filter(p=>p[1]<41),knee=[...round(v.cutwater,5),...[...stem].reverse()],below=o.alt?'#efe7d3':'#b9764a'
  const foot=[[172,42.4],[180,38.2],[188,38],[199,41.8]],up=[[172,45],[180,41],[188,41.4],[199,44.6]]
  return [clip('kneewood'+(o.alt?1:0),knee,[headFrame(v.cutwater,stem,{from:-1,f:o.alt?'#c9a468':BLACK})]),many(span(174,199,.75).map(x=>[[x,lineAt(foot,x)],[x,lineAt(up,x)]]),{w:.5,c:DEEP}),
    // Copper or white stuff covers the knee up to the waterline.
    clip('kneefoot'+(o.alt?1:0),knee,[box(140,-3,210,21.7,below,{w:0}),o.alt?'':[many(span(0,21,1.15).map(z=>[[140,z],[210,z]]),{w:.5,c:'#7a4526'}),many(span(0,20,1.15).flatMap((z,r)=>span(141+(r%2)*2,208,4).map(x=>[[x,z],[x,z+1.15]])),{w:.45,c:'#7a4526'})]]),line(knee,{w:1,close:true}),
    // 1805: black timbers between ochre rails, a white net above them.
    o.alt?[timbers.map(l=>line(l,{w:3.4,c:DEEP})),cheeks.map(l=>carved(l,4)),railsUp.map(l=>carved(l,3.4))]:[timbers.map(l=>[line(l,{w:5,c:INK}),line(l,{w:3.6,c:'#3a3f52'}),line(l.map(([x,z])=>[x-.22,z]),{w:.8,c:OCHRE})]),[...railsUp,...cheeks].map((l,i)=>carved(l,i?4:4.8,OCHRE)),many([...span(174,200,1.1).flatMap(x=>[[[x,lineAt(railsUp[0],x)],[x+1.6,lineAt(railsUp[0],x+1.6)+1.9]],[[x+1.6,lineAt(railsUp[0],x+1.6)],[x,lineAt(railsUp[0],x)+1.9]]])],{w:.35,c:'#8a7a5c'}),line(span(173,202,1).map(x=>[x,lineAt(railsUp[0],x)+1.9]),{w:.8,c:'#5c5142'})],
    foliage([[186,33.4],[193,34.2],[199,37.2],[203,41.6]],o.alt?1.1:.8,o.alt?GOLD:'#e0b45a'),area([[182,38.4],[186.6,38.4],[186.6,41],[182,41]],o.alt?'#c9a468':OCHRE,{w:.8}),many([[[183,38.4],[183,41]],[[185.4,38.4],[185.4,41]]],{w:.7,c:DEEP})]
}
/** 1765: a large carved group under a bust of the king. 1805: the royal arms with two children. */
const figureOn=o=>o.alt?carving.group1765(203.6,48.6):carving.figurehead(204.6,48.2)
const cathead=[174.6,49.2]
export const spec={
  name:'HMS Victory',length:v.stem[0][0]+.2,breadth:v.recorded.breadth,midship:88,water:21,reach:[1,176],stations:v.stations,bowRail:v.beak-.3,waleFrom:-1,
  box:{back:-19,front:206,top:66,high:216,head:310,end:66},keel:[-2.6,173.2,3],stem:v.stem,post:v.post,stemThick:2,
  outline,rail:v.railAt,section:v.section,floor,keelson:floor.map(([x,z])=>[x,z+.4]),keelsonDeep:1.7,thick:z=>2.15-1.1*Math.min(1,Math.max(0,(z-16)/30)),
  rows:{bottom:24},sheer:lines.sheer,
  wales:[{low:lines.waleLow,high:lines.waleHigh,planks:5},{low:at(lines.middle,-1.5),high:at(lines.middle,1.5),planks:3,rows:5},{low:at(lines.channel,-1.1),high:at(lines.channel,1.1),planks:2,rows:4}],
  colours:o=>o.alt?{wood:'#d9ab62',bottom:'white',wale:BLACK,lid:RED,bands:[[at(lines.sheer,.6),x=>v.railAt(x)+2,'#4d7396']],upperSeam:'#a07d48',shut:'#d9ab62'}:
    {wood:BLACK,bottom:'copper',wale:BLACK,lid:'#8e3327',seam:'#5d554c',seams:['#5d554c','#5d554c'],upperSeam:'#5d554c',shut:BLACK,bands:[[lines.waleHigh,at(lines.middle,-1.5),OCHRE],[at(lines.middle,1.5),at(lines.channel,-1.1),OCHRE],[at(lines.channel,1.1),lines.sheer,OCHRE]]},
  face:o=>o.alt?{}:{stem:BLACK,rudder:BLACK,cathead:OCHRE},sheathed:true,lidRise:.42,fenderFill:o=>o.alt?'#a07d48':'none',
  // Beatty: the hoops of the British masts were painted yellow, so that friend and enemy could be told apart.
  paint:{mast:OCHRE,hoop:'#b4853c',band:'#b4853c',sprit:OCHRE,yard:'#2f2b28',gaff:'#2f2b28',top:'#2f2b28',cap:'#2f2b28'},altPaint:{},
  tones:o=>o.alt?[[205,160,92],[226,188,122]]:[[198,154,80],[220,174,92]],painted:o=>o.alt?[{low:at(lines.sheer,.6),high:x=>v.railAt(x),f:()=>'#4d7396'}]:[{low:()=>21.2,high:at(lines.waleLow,0),f:()=>BLACK},{low:x=>lineAt(lines.sheer,x),high:x=>v.railAt(x),f:()=>BLACK}],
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
    {id:'middleGuns',deck:'middleDeck',ports:v.middlePorts,empty:[v.middlePorts.at(-1)],w:3.1,h:2.75,sill:2.1,gun:{long:9.5,k:1.42,shot:24}},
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
  rig:v.rigged,sprit:{...sprit,slope,seen:.58,low:v.spars.bowsprit,from:7,show:46,boom:v.spars.jibboom,boomFrom:47,yard:v.spars.spritsailYard,mainStay:[172,47.6],bob:[[52,203.6,33.6],[60,204.6,36.8]],gammon:{f:[31],x:199,z:40},striker:0,heel:[sprit.x,sprit.z]},
  gaff:{feet:50,thick:13,up:.66,clear:8,boom:{feet:58,thick:13,rise:6.5,later:true}},taff:-14,men:[[60,'quarterDeck'],[108,'upperDeck'],[66,'middleDeck'],[84,'gunDeck'],[64,'orlop']],
  rudder:{own:o=>carving.rudder(o,spec.rudder,spec.water+.7),shape:[[-.6,33],[v.post[1][0]+.1,29.6],[v.post[0][0]-.2,-3],[v.post[0][0]-7.4,-3],[v.post[0][0]-7,9],[v.post[0][0]-6.4,17],[-3.4,26],[-2.6,33]],wide:3.6,irons:[3,8.6,14.2,19.6,25]},
  hawse:[[180.4,30.2],[183.4,30.6]],anchor:{at:[168,46],long:20,cable:.8,stock:'#4a4038'},cathead,steps:[84.6],fenders:[91,94,107.4,123.6],
  catheadSide:o=>o.alt?[area([[170,45],[173.8,50.2],[175.6,50.6],[176.4,48.8],[174,47],[171.8,43.6]],'#a98250'),line([[174,50.2],[174.4,48.4],[176.4,48.8]],{w:.9}),dots([[172.4,46.6],[173.8,48.6]],{w:2.2})]:carving.cathead(...cathead),
  over:o=>[part('hammocks',carving.hammocks([[-12.4,36],[38,76],[88,136.6],[141.4,163]])),o.alt?'':part('flags',flags())],
  head,figure:figureOn,gallery,sternFace,lanterns,ensign:o=>o.alt?[line([[-15.6,59.6],[-14.6,56.4]],{w:4,c:DEEP}),british([-16.4,85],30,{joined:false})]:british(peak(),30,{joined:true,staff:false,lean:.1}),
  headPlan:p=>[area([[185,1.4],[205,.7],[205,-.7],[185,-1.4]],'#c9a468'),[1,-1].map(s=>[carved([[171,s*14],[180,s*9.6],[192,s*5],[204,s*1.4]],3),many(span(176,200,.8).map(x=>[[x,s*1.2],[x,s*Math.max(1.4,lineAt([[171,13.4],[180,9],[192,4.6],[204,1.2]],x))]]),{w:.6,c:DEEP}),box(180,s*3.4,184,s*6.4,'#c9a468',{w:.8}),ring(182,s*4.9,.7,{f:INK})])],
  gallerPlan:(p,o)=>[1,-1].map(s=>area([[-15.4,s*11],[-14.4,s*13.6],[-10,s*16.6],[2,s*17.8],[7.6,s*16.4],[7.6,s*14.6],[-12.4,s*12]],o.alt?'#d9b878':OCHRE,{w:1})),
  bowFace:(r,o)=>[o.alt?'':[carving.bowBands(r),carving.beakhead(r)],carving.spritEnd(r,o.alt?'#e3c48d':OCHRE),[1,-1].map(s=>[[[14,45],[8,41.6],[3.6,42.6],[1.2,47.4]],[[13.4,40.4],[7,37.4],[3,38.6],[1,44]],[[11,36.4],[6,34],[2.6,35.4],[.9,41]]].map(l=>carved(l.map(([y,z])=>[r+s*y,z]),3.6,o.alt?GOLD:OCHRE))),o.alt?[1,-1].map(s=>[figure([r+s*3.6,46.6],.95,{robe:s>0?'#d8c79a':'#5d87a1',arm:false}),foliage([[r+s*6,43],[r+s*3,42.4],[r,43]],1)]).concat(figure([r,50.2],1.15,{robe:'#aab4ba',arm:false})):carving.figureheadFront(r,48.4)]}
/** After end of the gaff, where the ensign of 1805 flies clear of the boom. */
function peak(){return [ship.R.gaffEnd[0]+.4,ship.R.gaffEnd[1]-.6]}
/** Beatty: Union flags at the stays of fore topmast and fore topgallant mast. The flag of the admiral flew at the fore. */
function flags(){
  const m=v.rigged.fore,on=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  return [carving.jack(on([m.x+.9,m.topTree+.6],ship.R.onSprit(v.spars.bowsprit.feet*.94),.42),13),carving.jack(on([m.x+1.6,m.topTree+m.gallant.feet],ship.R.boomEnd,.2),10),carving.command([m.x+1.4,m.truck-.6],17)]
}
export const ship=shipyard(spec)
const gun=id=>spec.batteries.find(b=>b.id===id)
export const enlarged=()=>fittings(spec,[gunPiece(ship,gun('lowerGuns'),'32-pounder · 32-Pfünder'),gunPiece(ship,gun('carronades'),'68-pounder carronade · 68-Pfünder-Karronade'),['arms','figurehead','Figurehead of 1805 · Galionsfigur von 1805',[-5,3],-4.6,carving.figurehead(0,0),8,6]])
