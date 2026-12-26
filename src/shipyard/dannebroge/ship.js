import {INK,RED,line,area,many,span,dots} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {dannebrog,DEEP,figure,foliage,GOLD,headFrame,rail as carved,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'

/** The Dannebroge for the drawings in ../draw.js, as fitted out in 1774. o.alt shows her as a blockship in the battle of 1801. */
const {gunDeck,upperDeck,quarterDeck,forecastle,poop,orlop,floor,lines,masts,ornament:o7,bowSheet:b7}=v
const at=(l,by)=>x=>lineAt(l,x)+by
const YELLOW='#dcae5c',WHITE='#f3ecd9',CROSS='#c1272d'
const outline=()=>[...v.counter,...span(-8,v.beak-.3,.9).map(x=>[x,v.railAt(x)]),[v.beak,v.railAt(v.beak-.1)],[v.beak+.3,lineAt(upperDeck,v.beak)+2],[v.stem[0][0]-3.2,lineAt(upperDeck,155)+1.2],...v.stem,[v.stem.at(-1)[0],0],[v.post[0][0],0]]
/** The white cross of the Dannebrog on red, in an oval. */
const shield=([x,z],r,k=.8)=>[`<ellipse cx="${(x*10).toFixed(1)}" cy="${(-z*10).toFixed(1)}" rx="${(r*k*10).toFixed(1)}" ry="${(r*10).toFixed(1)}" fill="${WHITE}" stroke="${GOLD}" stroke-width="2.4"/>`,cross([x,z],r*.62)]
const cross=([x,z],r)=>{const w=r*.3,e=r*.46,p=(a,b)=>[x+a,z+b];return area([p(-w,w),p(-e,r),p(e,r),p(w,w),p(r,e),p(r,-e),p(w,-w),p(e,-r),p(-e,-r),p(-w,-w),p(-r,-e),p(-r,e)],CROSS,{w:.7})}
/** Quarter gallery with two rows of windows, a band of crosses between them and the medallion below, after the sheet of 1772. */
function gallery(){
  const q=l=>l.map(p=>o7(...p)),band=q([[554,262],[645,269],[668,293],[563,284]]),mid=(i,n)=>{const t=(i+.5)/n;return [band[0][0]+(band[1][0]-band[0][0])*t+(band[3][0]-band[0][0])*.5,band[0][1]+(band[1][1]-band[0][1])*t+(band[3][1]-band[0][1])*.5]}
  return [area(q([[525,330],[548,357],[575,372],[606,422],[678,425],[690,382],[696,355],[640,262],[622,205],[530,200],[487,185],[510,262]]),'#c9a468',{w:1}),
    windows(q([[540,212],[617,219],[637,262],[553,257]]),3,{f:YELLOW,rows:4,cols:3}),windows(q([[565,287],[668,300],[690,350],[580,340]]),3,{f:YELLOW,rows:5,cols:4}),
    area(band,WHITE,{w:.9}),[0,1,2,3].map(i=>i%2?volute(mid(i,4),.75,1.6,1,GOLD):cross(mid(i,4),.8)),
    carved(q([[508,262],[560,284],[620,290],[672,297]]),2.6),carved(q([[526,330],[580,342],[640,350],[696,356]]),3),carved(q([[550,358],[600,372],[650,378],[692,382]]),3),
    area(q([[598,383],[688,384],[677,424],[608,420]]),'#b98a4c',{w:1}),many(span(386,420,4).map(y=>q([[600+(y-383)*.25,y],[686-(y-383)*.25,y+1]])),{w:.5,c:DEEP}),shield(o7(640,402),1.55),foliage(q([[610,424],[640,436],[676,426]]),.8),
    // Carved top over the upper windows.
    foliage(q([[530,186],[550,196],[566,182],[580,181],[596,198],[612,194],[628,222]]),1.2),volute(o7(578,192),.9,2,1,GOLD),line(q([[532,204],[620,212]]),{w:3,c:GOLD})]
}
const face=(x,y)=>[(x-218)/12.2,25.2+(435-y)/12.2]
function sternFace(){
  const q=l=>l.map(p=>face(...p)),out=[],both=l=>[...l,...l.map(([x,y])=>[436-x,y]).reverse()]
  out.push(area(q(both([[57,430],[45,378],[31,368],[20,338],[36,280],...round([[50,240],[80,190],[110,170],[140,161],[160,150],[218,146]],6)])),'#c9a468',{w:1.6}))
  out.push(area(q(both([[60,428],[84,366],[218,362]])),YELLOW,{w:.9}),[[42,376,72,374,66,414,54,414]].flatMap(([a,b,c,d,e,f,g,h])=>[[[a,b],[c,d],[e,f],[g,h]],[[436-a,b],[436-c,d],[436-e,f],[436-g,h]]]).map(p=>area(q(p),'#8a6234',{w:.9})))
  out.push(windows(q([[40,281],[396,281],[408,331],[28,331]]),10,{f:YELLOW,cols:4,rows:5}),windows(q([[82,196],[354,196],[372,243],[64,243]]),8,{f:YELLOW,cols:4,rows:4}))
  out.push(area(q([[48,247],[388,247],[398,276],[38,276]]),WHITE,{w:.9}),[62,95,128,160,189,218,247,276,308,341,374].map((x,i)=>i%2===1||x===218?cross(face(x,261),.95):volute(face(x,261),.95,1.7,x<218?1:-1,GOLD)))
  out.push([[[38,277],[218,266],[398,277]],[[20,338],[218,325],[416,338]],[[31,366],[218,360],[405,366]],[[56,429],[218,425],[380,429]],[[66,245],[218,240],[370,245]]].map(l=>carved(q(l),3)))
  out.push([147,289].map(x=>[area(q([[x-4,240],[x-3,190],[x+3,190],[x+4,240]]),WHITE,{w:.8}),area(q([[x-6,190],[x-5,183],[x+5,183],[x+6,190]]),GOLD,{w:.7})]))
  out.push([[148,188],[250,290]].map(([a,b])=>area(q([[a,391],[b,391],[b,422],[a,422]]),'#1d1713',{w:1.1})))
  // Name board between trophies, and the carving on top with the crowned shield.
  out.push(foliage(q([[160,346],[180,338],[196,346]]),1.1),foliage(q([[276,346],[258,338],[242,346]]),1.1),area(q([[192,332],[246,332],[248,354],[190,354]]),WHITE,{w:1}),`<text x="0" y="${-(face(0,347)[1]*10).toFixed(1)}" text-anchor="middle" font-size="9" fill="${INK}" font-style="italic" font-family="Georgia,'Times New Roman',serif">Dannebroge</text>`)
  out.push(line(q(both(round([[80,196],[118,180],[147,174],[165,152],[218,149]],6))),{w:4.4,c:INK}),line(q(both(round([[80,196],[118,180],[147,174],[165,152],[218,149]],6))),{w:2.8,c:GOLD}),[1,-1].map(s=>[volute(face(218+s*50,161),.95,2,s,GOLD),foliage([face(218+s*66,166),face(218+s*40,160),face(218+s*14,162)],1.3)]),shield(face(218,159),1.1,.85),area([[-.8,31],[-.8,31]],GOLD),dots([face(218,141)],{w:5,c:GOLD}))
  return out
}
const lanterns=()=>[[-10.6,49.4,1.7],[-9,50.6,2],[-7.6,49,1.7]]
const curve=l=>round(l.map(p=>b7(...p)),4)
const headRails=[[[996,288],[1003,320],[1020,340],[1050,350],[1080,350],[1110,344],[1140,330],[1165,310],[1192,290]],[[990,318],[998,350],[1015,368],[1050,376],[1085,375],[1120,365],[1150,348],[1182,325]],[[1020,397],[1060,398],[1100,392],[1140,378],[1170,355],[1192,335]]].map(curve)
const head=()=>[headFrame(v.cutwater,v.stem.filter(p=>p[1]<37),{from:-1,f:'#c9a468',cheeks:[[[1012,440],[1060,436],[1110,426],[1150,410],[1180,385],[1202,360]],[[1012,470],[1060,466],[1110,456],[1150,440],[1190,410],[1216,375]]].map(curve),timbers:[[1032,348,400],[1077,350,430],[1115,344,420],[1158,316,400]].map(([x,a,b])=>[b7(x,a),b7(x,b)]),grating:[156,167.4,headRails[1],headRails[0]],rails:headRails}),foliage(curve([[1070,452],[1110,440],[1150,424],[1184,398],[1206,372]]),.7)]
/** The warrior of 1772: crowned helmet, cloak, armour and a sword held upright. */
const warrior=([x,z],k)=>{
  const p=(a,b)=>[x+a*k,z+b*k]
  return [area(round([p(-.6,1.6),p(-2.4,.6),p(-2.2,-1),p(-3,-2.6),p(-1.6,-3.6),p(-2.2,-5.4),p(-.4,-4.6),p(.2,0),p(-.6,1.6)],4),'#a8452f',{w:1}),figure([x,z],k,{robe:'#b9bfc2',helmet:true,arm:false}),many([-.4,-1,-1.6,-2.2,-2.8].map(b=>[p(-1.1,b),p(.9,b+.1)]),{w:.8,c:'#5f676b'}),area([p(-1.2,-1.2),p(1.2,-1),p(1.4,-3),p(-1.4,-3.2)],'#dcc27a',{w:.8}),many(span(-1.1,1.1,.45).map(a=>[p(a,-1.2),p(a*1.1,-3.1)]),{w:.7,c:DEEP}),
    line([p(.1,-1),p(1,3.2)],{w:4*k,c:INK}),line([p(.1,-1),p(1,3.2)],{w:2.6*k,c:'#dfe4e6'}),line([p(-.5,.1),p(.7,.5)],{w:3*k,c:GOLD}),area([p(-.5,3.6),p(-.8,4.6),p(-.2,4.2),p(.2,4.9),p(.6,4.2),p(1.1,4.5),p(.9,3.5)],GOLD,{w:.7}),line(round([p(-.6,-4.6),p(-1.3,-6),p(-.4,-7)],4),{w:3*k,c:'#5f676b'})]
}
const figureOn=()=>warrior([170.6,34.9],1.12)
const sprit={x:142.5,z:24,slope:.55}
const HATCH=[[4.2,7.7,1.6],[19.7,23.4,3.3],[62,66.4,3],[79,85.8,3.1],[108.3,113.1,3.1],[145,147.6,1.3]]
const hold=(id,x0,x1,kind,more)=>({id,deck:'floor',top:'orlop',x0,x1,kind,...more}),low=(id,x0,x1,y0,y1,kind,more)=>({id,deck:'orlop',x0,x1,y0,y1,kind,...more})
export const spec={
  name:'Dannebroge',length:v.stem[0][0]+.2,breadth:42.4,midship:80,water:17.6,reach:[2,150],stations:v.stations,bowRail:v.beak-.3,waleFrom:-1,
  box:{back:-12,front:175,top:55,high:186,head:220,end:54},keel:[.9,142,1.4],stem:v.stem,post:v.post,stemThick:1.6,
  outline,rail:v.railAt,section:v.section,floor,keelson:floor.map(([x,z])=>[x,z+.4]),keelsonDeep:1.4,thick:z=>1.7-.8*Math.min(1,Math.max(0,(z-14)/26)),
  rows:{bottom:20},sheer:lines.sheer,
  wales:[{low:lines.waleLow,high:lines.waleHigh,planks:5},{low:at(lines.channel,-1),high:at(lines.channel,1),planks:2,rows:5}],
  colours:()=>({wood:YELLOW,bottom:'white',wale:'#2b2724',lid:RED,shut:YELLOW,upperSeam:'#a07d48',bands:[[at(lines.sheer,.4),x=>v.railAt(x)+2,'#2b2724']]}),
  mouldings:()=>[{z:lines.sheer,w:3.4,c:'#2b2724'},{z:x=>v.railAt(x)-.4,w:3.6,c:'#7a5a35'},{z:x=>v.railAt(x)-1.7,w:1.6,c:'#7a5a35',to:78}],
  decks:[
    {id:'orlop',line:orlop,from:6.5,to:150,beam:.95,plank:.25,light:true,half:v.outlines.orlop},
    {id:'gunDeck',line:gunDeck,from:.4,to:157,beam:1.35,plank:.35,step:6.7,half:v.outlines.gun},
    {id:'upperDeck',line:upperDeck,from:-3.4,to:156.6,beam:1.1,plank:.3,step:6.7},
    {id:'quarterDeck',line:quarterDeck,from:-6,to:75.6,beam:.8,plank:.25,step:5,f:'#f0ddb8'},
    {id:'forecastle',line:forecastle,from:115.6,to:v.beak,beam:.8,plank:.25,step:5},
    {id:'poop',line:poop,from:-7.6,to:33,beam:.5,plank:.2,step:3.4,light:true}],
  hatches:[
    ...HATCH.map(([x0,x1,h],i)=>({id:['','','','mainHatch','foreHatch',''][i]||undefined,decks:['gunDeck'],x0,x1,h,kind:i===2?'ladder':'grate'})),
    {decks:['upperDeck','gunDeck'],x0:34.7,x1:39.2,h:3.2,kind:'ladder'},{id:'mainHatch',decks:['upperDeck','orlop'],x0:79.3,x1:85.4,h:3,kind:'grate'},{id:'foreHatch',decks:['upperDeck','orlop'],x0:108.5,x1:113.2,h:2.8,kind:'grate'},{decks:['orlop'],x0:61.4,x1:66,h:2.9,kind:'ladder'},{decks:['upperDeck'],x0:61.6,x1:66,h:2.6,kind:'ladder'},
    {decks:['quarterDeck'],x0:48,x1:52.6,h:2.6,kind:'ladder'},{decks:['quarterDeck'],x0:38.6,x1:43.4,h:2.2,kind:'grate'},{decks:['forecastle'],x0:134,x1:137,h:1.8,kind:'grate'}],
  rooms:[
    hold('breadRoom',16.2,32.6,'bread',{name:['Bread','Brød']}),hold('magazine',33,44.2,'powder',{y0:-7.2,y1:7.2,name:['Powder','Krudt Kisten']}),hold('hold',45,65.6,'casks'),hold('well',66.2,74.5,'well',{y0:-3.6,y1:3.6,name:'Pumps',at:-2.8}),
    hold('shotLocker',66.2,76.2,'shot',{y0:3.7,y1:7.2,both:true,name:['Shot','Kugle Kister']}),hold('coal',74.7,78.5,'coal',{y0:-3.6,y1:3.6,name:['Coal','Kul'],at:-2.6}),hold('hold',78.8,120.8,'casks',{name:'Hold',size:18}),
    hold('foreMagazine',121.2,126.8,'powder',{y0:-7.4,y1:7.4,name:['Powder']}),hold('spiritRoom',130,135.8,'spirit',{name:['Brandy','cellar'],at:4}),
    low('breadStore',16,32.8,.4,14.2,'bread',{both:true,name:['Bread · Brød']}),low('powderRoom',33,46.2,-6.9,6.9,'powder',{name:['Powder room','Krudt Kammeret'],at:4}),low('breadStore',33,46.2,7.3,14.8,'bread',{both:true,name:'Bread'}),
    low('sailRoom',46.4,55.6,3,15,'store',{both:true,name:['Sail room','Sejl Køje']}),low('cables',60,103,5,14.6,'cables',{both:true,name:'Cables',open:'both'}),low('passage',60,103,15.8,99,'plain',{both:true,f:'#efe3cb',name:"Carpenter's walk · Løbegang",size:8,open:'both'}),
    low('cook',107.2,117,5.4,15,'store',{both:true,name:['Cook']}),low('peas',121.8,129.6,3,15,'casks',{both:true,name:['Peas','Ærter']}),low('bacon',129.8,136.4,3,14.4,'casks',{both:true,name:['Bacon','Flesk']}),
    low('orlopStores',136.6,146,3.6,99,'store',{both:true,name:['Stores']}),
    {id:'gunroom',deck:'gunDeck',x0:1,x1:18.4,kind:'store',open:'both',name:'Gunroom'},{id:'mess',deck:'gunDeck',x0:87,x1:107,y0:6.5,y1:99,both:true,kind:'mess',open:'both'},{id:'manger',deck:'gunDeck',x0:148.6,x1:157,kind:'pens',name:'Manger'},
    {id:'wardroom',deck:'upperDeck',x0:-3.6,x1:17,kind:'ward',hides:true,name:'Wardroom',size:12},{id:'steerage',deck:'upperDeck',x0:17,x1:23.8,kind:'steerage',hides:true},{id:'galley',deck:'upperDeck',x0:121.6,x1:134,y0:-6,y1:6,kind:'galley',open:'both'},
    {id:'greatCabin',deck:'quarterDeck',x0:-5.4,x1:15.8,kind:'great',hides:true,name:['Cabin of the','commander'],size:11},{id:'bedPlace',deck:'quarterDeck',x0:15.8,x1:23.6,kind:'cabin',hides:true},{id:'steerage',deck:'quarterDeck',x0:23.6,x1:32.6,kind:'steerage'}],
  batteries:[
    {id:'lowerGuns',deck:'gunDeck',ports:v.lowerPorts,w:3.3,h:2.8,sill:2.2,gun:{long:9.4,k:1.45,shot:24}},
    {id:'upperGuns',deck:'upperDeck',ports:v.upperPorts,w:2.7,h:2.5,sill:1.9,gun:{long:8.6,k:1.2,shot:12}},
    {id:'quarterGuns',deck:'quarterDeck',ports:v.quarterPorts,w:2.5,h:2.2,sill:1.5,lid:false,racks:false,gun:{long:6.6,k:1,shot:8}},
    {id:'foreGuns',deck:'forecastle',ports:[125.4,143.4],w:2.4,h:1.9,sill:1.3,lid:false,racks:false,gun:{long:6.6,k:1,shot:8}}],
  fixtures:[
    {id:'capstan',kind:'capstan',x:53.6,deck:'gunDeck',up:'upperDeck'},{id:'capstan',kind:'capstan',x:97.4,deck:'gunDeck',up:'upperDeck',short:true},
    {id:'wheel',kind:'wheel',x:36,deck:'quarterDeck',k:1.2},{id:'binnacle',kind:'binnacle',x:40.4,deck:'quarterDeck'},{id:'tiller',kind:'tiller',x0:.6,x1:18,deck:'gunDeck',high:4.8,wheel:{x:36,deck:'quarterDeck'}},
    {id:'chainPumps',kind:'chainPumps',x:70.6,deck:'gunDeck'},{id:'galley',kind:'stove',x:125.6,k:1.15,wide:8,deck:'upperDeck',funnel:'forecastle'},
    {id:'bitts',kind:'bitts',x:122.2,deck:'gunDeck',half:4,k:.8,h:4.4},{id:'bitts',kind:'bitts',x:134.4,deck:'gunDeck',half:4,k:.8,h:4.4},{id:'bell',kind:'bell',x:117,deck:'forecastle'}],
  plans:{
    quarter:{name:'Quarterdeck and forecastle',decks:['quarterDeck','forecastle'],waist:'upperDeck',boats:true,outside:true,half:[[-6.6,11],[4,11.8],[17.2,12.6],[24,13.5],[31,14.4],[45,15.7],[60,16.2],[120,16.2],[131,15.9],[143.7,14],[v.beak-.4,12],[v.beak,11.4]],wall:.9},
    upper:{name:'Upper gun deck',decks:['upperDeck'],half:[[-3.6,11.8],[10,12.8],[17.2,13.9],[24,14.9],[31,15.9],[45,17.1],[60,17.5],[96,17.6],[122,17.4],[129.6,16.8],[136.6,15.9],[143.7,14.4],[150.6,10.6],[154,6.8],[157.2,.4]]},
    lower:{name:'Lower gun deck',decks:['gunDeck'],wall:1.8},orlop:{name:'Orlop',decks:['orlop'],half:v.outlines.orlop,wall:1.7,knees:false},hold:{name:'Hold',decks:[],below:'orlop',floor:true,half:v.outlines.orlop.map(([x,h])=>[x,Math.max(.4,h-2.2)]),wall:.8,knees:false}},
  boats:[{x:92,z:39.4,l:30,wide:8.6,y:0},{x:95,z:42.2,l:24,wide:7,y:0,f:'#d5c094'},{x:104,z:39.4,l:20,wide:5.6,y:-7,f:'#e0d0a8'}],
  rig:v.rigged,sprit:{...sprit,low:v.spars.bowsprit,from:4,show:38,boom:v.spars.jibboom,boomFrom:43,yard:v.spars.spritsailYard,mainStay:[146,40.6],bob:[[42,170,24.6],[50,171,28]],gammon:{f:[25],x:164.6,z:31},striker:0,heel:[sprit.x,sprit.z]},
  gaff:{feet:36.5,tail:43.5,thick:13.5,up:.785,drop:9.4,clear:7.4},taff:-7.6,men:[[56,'quarterDeck'],[100,'upperDeck'],[74,'gunDeck'],[57,'orlop']],
  rudder:{shape:[[.2,29],[v.post[1][0]+.1,26.4],[v.post[0][0]-.2,-1.4],[v.post[0][0]-5.6,-1.4],[v.post[0][0]-5.2,8],[v.post[0][0]-4.8,15],[-2.4,22],[-1.8,29]],wide:3,irons:[2.4,7.4,12.4,17.4,22.4]},
  hawse:[1027,1044].map(x=>b7(x,413)),anchor:{at:[142,39],long:17,cable:.7},cathead:[153.4,37.6],steps:[77.6],fenders:[84,87],
  catheadSide:()=>[area([b7(963,287),b7(963,272),b7(1033,261),b7(1033,277)],'#a98250'),line([b7(1021,263),b7(1021,278)],{w:.9}),dots([b7(1027,266),b7(1027,274)],{w:2.2})],
  head,figure:figureOn,gallery,sternFace,lanterns,ensign:()=>dannebrog([-9.6,70],26),
  headPlan:()=>[area([[157,1.1],[172,.6],[172,-.6],[157,-1.1]],'#c9a468'),[1,-1].map(s=>[carved([[150.6,s*11.6],[156,s*8.4],[164,s*4.4],[171,s*1.2]],3),many(span(157,169,.8).map(x=>[[x,s],[x,s*Math.max(1.1,lineAt([[150,11],[156,7.8],[164,3.9],[171,1]],x))]]),{w:.6,c:DEEP})])],
  gallerPlan:()=>[1,-1].map(s=>area([[-8.4,s*10],[-7,s*12.4],[-3,s*15],[4,s*15.6],[8.6,s*14.4],[8.6,s*12],[-6,s*10.6]],'#d9b878',{w:1})),
  bowFace:r=>[[1,-1].map(s=>[carved([[r+s*11.6,37],[r+s*7,32.4],[r+s*3,33],[r+s*1,36.4]],3),carved([[r+s*11,33.6],[r+s*6,30],[r+s*2.6,30.6],[r+s*.9,34]],3),carved([[r+s*9,28.4],[r+s*5,27.6],[r+s*2.2,28.6],[r+s*.8,31]],3)]),warrior([r-.2,36],1.05)],
  stripped:{box:{back:-12,front:175,top:55,high:118,head:220,end:54},rig:v.cutDown,gaff:null,jib:false,studding:false,running:false,sprit:{...sprit,low:v.spars.bowsprit,from:4,show:38,mainStay:[146,40.6],gammon:{f:[25],x:164.6,z:31}}}}
export const ship=shipyard(spec)
const gun=id=>spec.batteries.find(b=>b.id===id)
export const enlarged=()=>fittings(spec,[gunPiece(ship,gun('lowerGuns'),'Lower deck gun · Geschütz im unteren Deck'),gunPiece(ship,gun('upperGuns'),'Upper deck gun · Geschütz im Oberdeck'),['warrior','figurehead','Figurehead · Galionsfigur',[-3,3],-9.2,warrior([0,0],1.12),8,6.4],['medallion','gallery','Medallion of the gallery · Medaillon der Galerie',[-1,1],-2,shield([0,.2],1.55),3.4,2]])
