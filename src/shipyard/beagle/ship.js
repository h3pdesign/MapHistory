import {IRON,INK,ROPE,line,area,areas,many,box,ring,span,dots,square,part,rope,pole,bar,man,between} from '../../resolution/pen.js'
import {round,lineAt,halfAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {boatPlan} from '../stores.js'
import {headFrame,rail as carved,british,volute,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import * as v from './plan.js'

/** HMS Beagle for the drawings in ../draw.js, on the voyage with Darwin. o.alt shows her as a new brig of ten guns, 1820. */
const {lines,side:at,dx,rx,cabin}=v
const by=(l,k)=>x=>lineAt(l,x)+k
const BLACK='#38332c',WHITE='#ece4d0',CAP='#4a3a2a',BRASS='#c9a24a',OAK='#a98250',ELM='#8a6234',MAHOGANY='#8f5a35',BOOKS=['#7a3b2e','#46607a','#5d7a63','#b08a4a','#6b4a2b']
const U='upperDeck',O='flushDeck',L='lowerDeck',NOW={when:false},NEW={when:true}
const outline=(o={})=>{const top=o.alt?18.9:19.7;return [...v.counter.filter(p=>p[1]<top),...span(-4.6,91.4,1).concat([12,12.02,75.58,75.6]).sort((a,b)=>a-b).map(x=>[x,v.railAt(x,o.alt)]),...v.stem.filter(p=>p[1]<(o.alt?18:19.9)),[v.post[0][0],0]]}
const curve=l=>round(l.map(q=>at(...q)),4)
/** Rows of books on a board. */
const books=(x0,x1,z,h=.75,seed=0)=>[span(x0+.08,x1-.2,.17).map((x,i)=>box(x,z,x+.15,z+h*(.72+.28*(((i*7+seed)%5)/4)),BOOKS[(i*3+seed)%5],{w:.25})),areas([square(x0,z-.1,x1,z)],ELM,{w:.4})]

/* ---- outside ---- */
/** A whaleboat, sharp at both ends, seen from the side. */
const whaler=(x,z,l,f='#4d463c')=>[area(round([[x,z+l*.115],[x+l*.05,z+l*.035],[x+l*.2,z+.05],[x+l*.5,z],[x+l*.8,z+.05],[x+l*.95,z+l*.035],[x+l,z+l*.115],[x+l*.8,z+l*.086],[x+l*.5,z+l*.076],[x+l*.2,z+l*.086]],5),f,{w:1}),many([.025,.05].map(k=>round([[x+l*.04,z+l*(k+.03)],[x+l*.25,z+l*k*.9],[x+l*.5,z+l*k*.8],[x+l*.75,z+l*k*.9],[x+l*.96,z+l*(k+.03)]],4)),{w:.5,c:'#9b8f7b'})]
const quarter={x:-1.2,l:25,z:17.6},skids=[{x:7.6,l:28,z:21.2,y:3.3},{x:7.6,l:28,z:21.2,y:-3.3}],SKIDS=[13.2,30.6]
const davits=()=>[[2.4],[19.6]].map(([x])=>[line(round([[x,16.6],[x,22.4],[x+.5,23.6],[x+1.3,24]],5),{w:3.2,c:INK}),line(round([[x,16.6],[x,22.4],[x+.5,23.6],[x+1.3,24]],5),{w:2,c:'#6b6256'}),many([[[x+1.3,24],[x+1.3,quarter.z+1.8]],[[x+1.5,24],[x+1.5,quarter.z+1.8]]],{w:.8,c:ROPE})])
const jolly=()=>[line([[-4.6,19.9],[-9.6,21.4]],{w:3.6,c:INK}),line([[-4.6,19.9],[-9.6,21.4]],{w:2.4,c:'#6b6256'}),many([[[-9.3,21.3],[-9.3,18.4]],[[-6.1,20.3],[-6.1,18.4]]],{w:.7,c:ROPE}),area(round([[-10,18.6],[-9.6,16.6],[-7.8,15.9],[-6,16.6],[-5.6,18.6],[-7.8,18.3]],5),'#5a5348',{w:1}),many([[[-9.7,17.6],[-7.8,17],[-5.9,17.6]]],{w:.5,c:'#9b8f7b'})]
const waistRail=()=>{const top=x=>v.railVoyage(x)+1.3,xs=span(12.4,75.2,1.2);return [area([...xs.map(x=>[x,top(x)]),...[...xs].reverse().map(x=>[x,v.railVoyage(x)])],'#d8cdb2',{w:.7}),many(xs.slice(0,-1).flatMap(x=>[[[x,top(x)],[x+1.2,v.railVoyage(x+1.2)]],[[x,v.railVoyage(x)],[x+1.2,top(x+1.2)]]]),{w:.35,c:'#8d7c5c'})]}
const poopRail=()=>[span(-4,11.6,2.6).map(x=>line([[x,v.railVoyage(x)],[x,v.railVoyage(x)+2.7]],{w:1.4,c:IRON})),many([1.4,2.7].map(k=>[[-4,v.railVoyage(-4)+k],[11.6,v.railVoyage(11.6)+k]]),{w:.8,c:IRON})]
const boatGun=(k=1,x0=86.2,z0=lineAt(v.forecastle,86.2))=>[area([[x0-2*k,z0+.35],[x0+1.6*k,z0+.35],[x0+1.6*k,z0+.9*k],[x0-2*k,z0+.9*k]],'#8c5a2b',{w:.8}),area(round([[x0-1.6*k,z0+1.6*k],[x0-1.7*k,z0+.95*k],[x0+1.7*k,z0+1.05*k],[x0+1.7*k,z0+1.6*k],[x0-1.6*k,z0+1.7*k]],3),BRASS,{w:.8}),ring(x0-1.95*k,z0+1.32*k,.2*k,{f:BRASS,w:.7}),dots([[x0-1.4*k,z0+.6*k],[x0+1*k,z0+.6*k]],{w:2,c:INK})]
const over=o=>o.alt?[]:[part('rail',waistRail(),poopRail()),part('whaleboats',skids.slice(0,1).map(b=>[SKIDS.map(x=>box(x-.35,v.railVoyage(x),x+.35,b.z,OAK)),whaler(b.x,b.z,b.l)]),davits(),whaler(quarter.x,quarter.z,quarter.l)),part('jollyBoat',jolly()),part('boatGun',boatGun()),part('steps',[1,2,3,4].map(i=>box(37.6,lineAt(lines.strake,38)+2.6-i*1.25,39.8,lineAt(lines.strake,38)+2.8-i*1.25,ELM,{w:.6})))]
const headRails=[[[4498,642],[4560,637],[4616,630],[4690,620],[4758,606]],[[4566,675],[4640,664],[4740,640],[4800,612],[4836,578]]].map(curve)
const head=()=>headFrame(v.cutwater,v.stem,{from:-1,f:'#4a4238',cheeks:[[[4498,722],[4600,707],[4740,672],[4800,640],[4838,600]],[[4480,782],[4596,770],[4750,722],[4812,675],[4836,628]]].map(curve),timbers:[[4616,630,700],[4676,622,688],[4748,608,664]].map(([x,a,b])=>[at(x,a),at(x,b)]),rails:headRails})
/** Head of a dog, as King drew it, or the plain scroll of the class. */
const dog=([x,z]=[98.1,18],k=1)=>{const p=(a,b)=>[x+a*k,z+b*k];return [area(round([p(-1.9,-1.4),p(-1.6,.2),p(-.9,1.2),p(.1,1.5),p(.8,1.1),p(1.2,.75),p(2.1,.55),p(2.35,.2),p(2.1,-.1),p(1.1,-.2),p(.5,-.6),p(-.1,-1.3),p(-1,-2),p(-1.9,-1.4)],4),'#efe6d2',{w:1}),area(round([p(-.7,1.1),p(-1.25,.5),p(-1.2,-.6),p(-.65,-1),p(-.15,-.2),p(-.05,.8),p(-.7,1.1)],4),MAHOGANY,{w:.8}),area(round([p(2,.6),p(2.4,.45),p(2.4,.15),p(2.05,.2)],3),INK,{w:.4}),dots([p(.75,.72)],{w:2.6*k,c:INK}),many([[p(2.1,.05),p(1.2,.05)]],{w:.7,c:INK})]}
const figurehead=o=>o.alt?[volute(at(4826,634),.75,2,1,'#c9b892'),volute(at(4846,566),.6,2,1,'#c9b892')]:dog()
function sternFace(o){
  const half=z=>lineAt([[13.3,7.9],[16,7.9],[17.5,7.5],[18.6,6.6]],z),out=[]
  out.push(area([...[13.3,14.6,16,17.5,18.6].map(z=>[half(z),z]),...round([[5.4,19.4],[3.4,19.7],[0,19.85],[-3.4,19.7],[-5.4,19.4]],4),...[18.6,17.5,16,14.6,13.3].map(z=>[-half(z),z])],BLACK,{w:1.5}))
  out.push(area([[-7.9,15.9],[7.9,15.9],[7.9,15],[-7.9,15]],WHITE,{w:.7}),many(span(13.8,19.2,.7).map(z=>[[-half(z)+.2,z],[half(z)-.2,z]]),{w:.4,c:'#6d655c'}))
  for(const s of [1,-1])out.push(part('sternPorts',o.alt?box(s*1.75,16.2,s*4.2,18.9,'#1d1713'):[box(s*1.75,16.2,s*4.2,18.9,'#2b2621'),windows([[s*1.95,18.6],[s*4,18.6],[s*4,16.5],[s*1.95,16.5]],1,{f:'#4a4238',rows:3,cols:3})]))
  out.push([[13.4,2.4],[15,2],[15.9,2]].map(([z,w])=>line([[-half(z),z],[0,z+.15],[half(z),z]],{w:w+1,c:CAP})),line(round([[-7.8,16.2],[-7.2,18.1],[-5.4,19.4],[0,19.85],[5.4,19.4],[7.2,18.1],[7.8,16.2]],5),{w:3,c:CAP}))
  return out
}

/* ---- inside ---- */
const sprit={x:80.3,z:14.45,slope:.352}
const hatch=(decks,x0,x1,h,kind,id,more)=>({decks,x0,x1,h,kind,id,...more})
const room=(id,deck,x0,x1,y0,y1,kind,name,more)=>({id,deck,x0,x1,y0,y1,kind,name,...more})
const twice=q=>[{...q,deck:U,...NOW},{...q,deck:O,...NEW}]
/** The poop cabin where Darwin worked and slept, after its plan. Heights are assumed. */
const T=[...cabin(375,491),...cabin(666,292)]
const tableTop=2.6
function cabinLong(x0,x1,f,c){
  const z=f(3),top=c(3),shelf=[.25,1.25,2.25,3.25,4.25]
  return [shelf.map((h,i)=>books(x0+.05,cabin(0,566)[0],z+h,.8,i)),box(T[0],z+tableTop,T[2],z+tableTop+.18,MAHOGANY),many([T[0]+.3,T[2]-.3].map(x=>[[x,z],[x,z+tableTop]]),{w:2.6,c:MAHOGANY}),areas([square(T[0]+.6,z+tableTop+.18,T[0]+2.4,z+tableTop+.24),square(T[0]+2.6,z+tableTop+.18,T[2]-.5,z+tableTop+.26)],'#fff',{w:.4}),
    box(6.95,z,8.5,z+4.4,'#a9773a'),many(span(.75,3.7,.73).map(h=>[[6.95,z+h],[8.5,z+h]]),{w:.6}),dots(span(.4,4.1,.73).flatMap(h=>[[7.35,z+h],[8.1,z+h]]),{w:1.6,c:'#e6cfa3'}),box(6.15,z,6.8,z+1.4,ELM,{w:.7}),
    line([[1.2,top-.1],[1.7,top-1]],{w:.8,c:ROPE}),line([[7,top-.1],[6.5,top-1]],{w:.8,c:ROPE}),area(round([[1.7,top-1],[4.1,top-1.75],[6.5,top-1],[4.1,top-1.2]],5),'#e7dcc2',{w:.7})]
}
const cabinCross=(y0,y1,z,c,s,w)=>{const e=Math.min(y1,w(z+2));return [s>0?[box(-3.3,z+tableTop,3.1,z+tableTop+.18,MAHOGANY),many([-3,2.8].map(y=>[[y,z],[y,z+tableTop]]),{w:2.6,c:MAHOGANY}),area(round([[-1.2,c-.9],[-.8,c-1.6],[.8,c-1.6],[1.2,c-.9],[0,c-1.15]],4),'#e7dcc2',{w:.7}),many([[[-1.2,c-.9],[0,c]],[[1.2,c-.9],[0,c]]],{w:.6,c:ROPE})]:[.25,1.25,2.25,3.25,4.25].map((h,i)=>books(-e+.05,-Math.max(5.4,e-2),z+h,.8,i))]}
const cabinPlan=(x0,x1,y0,y1,s)=>{
  if(s<0)return ''
  const b=(px0,py0,px1,py1,f,o)=>{const [a,c]=cabin(px0,py0),[e,g]=cabin(px1,py1);return box(a,c,e,g,f,o)},l=(...p)=>p.map(q=>cabin(...q))
  return [b(320,647,711,566,'#c9a874'),many([420,613].map(x=>l([x,647],[x,566])),{w:.8}),span(328,700,14).map((x,i)=>b(x,640,x+11,600,BOOKS[i%5],{w:.25})),
    area(l([711,647],[781,647],[795,557],[711,557]),'#c9a874'),area(l([746,480],[809,480],[858,228],[766,228]),'#c9a874'),many([l([760,400],[826,400]),l([762,317],[841,317])],{w:.8}),span(238,470,14).map((y,i)=>b(766,y,794,y+11,BOOKS[(i*3)%5],{w:.25})),
    b(431,531,627,507,'#a98250'),line(l([530,556],[530,492]),{w:6,c:ELM}),[1,-1].map(k=>bar(cabin(516-k*50,205),cabin(516-k*190,360),.42,'#b98d5d')),
    area(l([375,292],[666,292],[666,491],[375,491]),MAHOGANY,{w:1.2}),b(420,330,520,440,'#fdf8ea',{w:.5}),b(535,345,630,430,'#f6ecd4',{w:.5}),many([l([430,350],[505,420]),l([440,410],[510,345])],{w:.4}),
    area(l([317,226],[449,226],[449,155],[360,155],[317,203]),'#a9773a'),many([l([330,212],[440,212])],{w:.6}),b(449,203,539,155,'#cfe0e4'),b(539,206,627,155,'#c9a56b'),b(322,450,372,382,'#a9773a'),b(708,274,755,234,'#a9773a'),
    ring(...cabin(350,252),.45,{f:'#b98d5d'}),line(l([645,203],[703,160]),{w:3,c:'#c9a874'})]
}
/** Iron tanks for water with casks of meat on top. */
const tanksLong=(x0,x1,f,c)=>{const out=[],s=(x1-x0)/Math.round((x1-x0)/4);for(let x=x0;x<x1-1;x+=s){const z=Math.max(f(x),f(x+s))+.7;out.push(box(x+.08,z,x+s-.08,z+2.4,'#7d848a'),dots([[x+.5,z+2],[x+s-.5,z+2],[x+.5,z+.4],[x+s-.5,z+.4]],{w:1.4,c:INK}),line([[x+s/2,z+1.6],[x+s/2,z+2.1]],{w:2.4,c:IRON}),z+4.6<c(x)?[ring(x+s*.27,z+3.4,.92,{f:'#c49a62'}),ring(x+s*.75,z+3.4,.92,{f:'#c49a62'}),ring(x+s*.27,z+3.4,.74,{w:.5}),ring(x+s*.75,z+3.4,.74,{w:.5})]:'')}return out}
const tanksCross=(y0,y1,z,c,s,w)=>[[.1,.7],[3.1,2.3]].filter(([y,h])=>w(z+h+.2)>y+2.7).map(([y,h])=>box(s*y,z+h,s*(y+2.8),z+h+2.4,'#7d848a')).concat([1.05].map(y=>[ring(s*y,z+4.05,.92,{f:'#c49a62'}),ring(s*y,z+4.05,.74,{w:.5})]))
const tanksPlan=(x0,x1,y0,y1,s)=>span(x0+.1,x1-3.6,4).flatMap(x=>[.1,3.1].map(y=>[box(x,s*y,x+3.8,s*(y+2.8),'#7d848a'),ring(x+1.9,s*(y+1.4),.6,{f:'#5a5f62'})]))
/** Chronometers in sawdust on two shelves. */
const watch=(x,z,k=1)=>[box(x-.42*k,z,x+.42*k,z+.62*k,MAHOGANY,{w:.6}),ring(x,z+.62*k,.3*k,{f:'#fdf8ea',w:.6}),line([[x,z+.62*k],[x+.12*k,z+.8*k]],{w:.6})]
const chronoLong=(x0,x1,f)=>[1.1,2.5].map(h=>[box(x0+.1,f(x0)+h,x1-.1,f(x0)+h+.32,'#e0c48c',{w:.6}),span(x0+.65,x1-.5,.95).map(x=>watch(x,f(x0)+h+.12))])
const chronoCross=(y0,y1,z,c,s,w)=>[1.1,2.5].map(h=>{const e=Math.min(y1,w(z+h))-.1;return [box(s*(e-2.8),z+h,s*e,z+h+.32,'#e0c48c',{w:.6}),span(e-2.4,e-.4,.95).map(y=>watch(s*y,z+h+.12))]})
const chronoPlan=(x0,x1,y0,y1,s,p)=>span(x0+.6,x1-.5,.95).flatMap(x=>[.6,1.6,2.6].map(k=>Math.abs(y1)-k).filter(y=>y>Math.abs(y0)+.3).map(y=>[box(x-.38,s*y-.38,x+.38,s*y+.38,MAHOGANY,{w:.5}),ring(x,s*y,.28,{f:'#fdf8ea',w:.5})]))
const chainLong=(x0,x1,f)=>span(0,3,1).flatMap(r=>span(x0+.5+r*.35,x1-.5-r*.35,.7).map(x=>ring(x,f(x)+.4+r*.45,.26,{w:1.4,c:IRON})))
const gun={long:6,k:.72,shot:6},PORTS=[18.4,28.6,38.9,49.2,59.4,69.1]
const port={w:2.95,h:2.7,sill:1.1,racks:false}
const cot=(x,z)=>[line([[x,z+3.5],[x+.7,z+2.2],[x+5.3,z+2.2],[x+6,z+3.5]],{w:.7,c:ROPE}),area(round([[x+.7,z+2.2],[x+3,z+1.3],[x+5.3,z+2.2],[x+3,z+1.9]],5),'#e7dcc2',{w:.6})]
const spare=[[9.4,.42],[8.6,.36],[7.9,.28]]
const LEVEL=[[2,8],[88,7.3]],upperHalf=v.planAt(v.upperDeck,1.5,-3.4,91.4)
export const spec={
  name:'Beagle',without:['pump','capstan','capstanTop','lantern','binnacle'],length:91,breadth:24.4,midship:47,water:10.9,reach:[2,86],stations:v.stations,bowRail:91.4,waleFrom:-2,
  box:{back:-13,front:104,top:32,high:106,head:140,left:180,right:1330,end:32,cut:33,ruler:60},keel:[5.4,82,1.3],stem:v.stem.filter(p=>p[1]<19.8),post:v.post,stemThick:1.1,
  outline,rail:(x,o)=>v.railAt(x,o?.alt),section:v.section,floor:v.floor,keelson:v.floor.filter(([x])=>x>8&&x<82).map(([x,z])=>[x,z+.35]),keelsonDeep:1,thick:()=>.8,
  rows:{bottom:14},sheer:x=>v.railVoyage(x),
  wales:[{low:lines.waleLow,high:by(lines.waleLow,2.6),planks:3,f:()=>'#23201c'},{low:by(lines.strake,-.12),high:by(lines.strake,.22),planks:1,rows:3,f:()=>'#23201c'}],
  colours:()=>({wood:BLACK,bottom:'copper',wale:'#23201c',seams:['#5f574c'],upperSeam:'#5f574c',shut:'#2b2721',lid:'#2b2721',bands:[[by(lines.strake,.45),by(lines.strake,1.35),WHITE]]}),
  tones:()=>[[58,52,45],[96,88,76]],
  mouldings:o=>o.alt?[{z:by(lines.rail,-.12),w:3,c:CAP}]:[{z:x=>v.railVoyage(x)-.12,w:3,c:CAP}],
  decks:[
    {id:L,line:v.lowerDeck,from:8.3,to:84.4,beam:.62,plank:.2,step:3.6},{id:O,line:v.flushDeck,from:-3,to:90.6,beam:.75,plank:.22,step:3.6,...NEW},{id:U,line:v.upperDeck,from:-3,to:90.6,beam:.75,plank:.22,step:3.6,...NOW},
    {id:'poop',line:v.poop,from:-4.6,to:12,beam:.4,plank:.18,step:2.6,roof:true,light:true,...NOW},{id:'forecastle',line:v.forecastle,from:75.6,to:91,beam:.45,plank:.18,step:2.6,roof:true,light:true,...NOW}],
  hatches:[
    hatch([O],4.2,6.6,1.2,'grate','breadScuttle',NEW),hatch([U,O],16.7,19.5,1.9,'ladder'),hatch([U,O],36.8,41.9,2.7,'grate','mainHatch'),hatch([U,O],59.8,62.9,2.7,'ladder','foreHatch'),hatch([U,O],64.6,66.4,1.5,'grate','galleyGrating'),
    hatch([L],36.8,41.9,2.7,'grate','mainHatch'),hatch([L],59.8,62.9,1.5,'grate','foreHatch')],
  rooms:[
    room('magazine','floor',8.6,16.4,undefined,undefined,'powder','Magazine',{top:L}),room('slops','floor',16.6,28.2,undefined,undefined,'store',['Gunroom stores','and clothes'],{top:L}),room('spiritRoom','floor',28.4,33.8,undefined,undefined,'spirit','Spirits',{top:L}),room('well','floor',34,37.8,-3,3,'well','Pumps',{top:L,size:8}),
    room('hold','floor',38,64.6,undefined,undefined,'tanks','Main hold: water, beef and pork',{top:L,size:13,...NOW}),room('hold','floor',38,66.6,undefined,undefined,'casks','Hold',{top:L,size:14,...NEW}),
    room('chainLocker','floor',64.8,71.4,undefined,undefined,'chain',['Sails and','chain cable'],{top:L,...NOW}),room('coal','floor',75.2,82,undefined,undefined,'coal','Coals',{top:L,...NOW}),room('coal','floor',66.8,75.4,undefined,undefined,'coal','Coals',{top:L,...NEW}),
    room('captainStore','floor',2.6,8.2,undefined,undefined,'store',undefined,{top:U,...NOW}),room('breadRoom','floor',2.6,8.2,undefined,undefined,'bread',undefined,{top:O,...NEW}),
    room('captainCabin',L,8.4,16.5,undefined,undefined,'captain',["Captain's",'cabin']),
    room('chronometers',L,16.8,19.6,-99,-4.6,'chrono',['Chrono-','meters'],{size:7,...NOW}),room('pantry',L,16.8,19.6,-99,-4.6,'store','Pantry',{size:7,...NEW}),
    room('master',L,16.8,dx(1184),4.7,99,'cabin','Master'),room('surgeonCabin',L,dx(1184),29,4.9,99,'cabin','Surgeon'),room('purser',L,29.2,35.6,6.2,99,'cabin','Purser'),
    room('firstLieutenant',L,19.7,dx(1184)+.6,-99,-5.1,'cabin',['First','lieutenant'],{size:8}),room('secondLieutenant',L,dx(1184)+.6,28.4,-99,-5.3,'cabin',['Second','lieutenant'],{size:8}),
    room('midshipmen',L,28.6,35.6,-99,-3,'mess',["Midshipmen's",'berth'],{size:9}),room('dispensary',L,28.6,31.6,-2.9,4.4,'surgeon',['Dispen-','sary'],{size:7}),
    room('gunroom',L,19.7,28.3,-4.7,4.7,'gunroom','Gunroom'),
    room('boatswain',L,rx(848),rx(968),6.6,99,'cabin','Boatswain'),room('gunner',L,rx(848),rx(975),-99,-6.6,'cabin','Gunner'),
    room('steward',L,rx(968),rx(1096),6.7,99,'cabin',["Captain's",'steward'],NEW),room('boatswainBin',L,rx(1098),rx(1305),6.8,99,'store',["Boatswain's",'store bin'],NEW),room('carpenterCabin',L,rx(975),rx(1104),-99,-6.7,'cabin','Carpenter',NEW),room('carpenterBin',L,rx(1104),rx(1312),-99,-6.8,'store',["Carpenter's",'store bin'],NEW),room('gunnerBin',L,rx(1312),rx(1472),-99,-6.4,'store',["Gunner's",'store bin'],NEW),
    room('sailRoom',L,rx(1000),rx(1263),-2.7,2.7,'sails','Sail room',NEW),
    room('mess',L,42.4,59.4,3,99,'mess',undefined,{both:true,open:'both',...NOW}),
    room('boatswainCabin',L,rx(1472),rx(1595),4.9,99,'cabin',["Boatswain's",'cabin'],NEW),room('carpenterFore',L,rx(1480),rx(1603),-99,-5.2,'cabin',["Carpenter's",'cabin'],NEW),room('boatswainStore',L,rx(1597),80.4,3.2,99,'store',["Boatswain's",'store room'],NEW),room('carpenterStore',L,rx(1603),80.4,-99,-3.4,'store',["Carpenter's",'store room'],NEW),room('gunnerStore',L,rx(1650),80.4,-3.3,3.1,'store',["Gunner's",'store room'],NEW),
    room('sickBay',L,75.4,84,undefined,undefined,'sick','Sick bay',NOW),
    room('waterCloset',U,-2.3,6.8,4.45,99,'plain',undefined,NOW),room('poopCabin',U,-2.35,8.5,-99,4.37,'poopCabin',undefined,NOW),room('stokesCabin',U,8.6,11.6,-99,-4.15,'cabin',['Stokes'],{size:8,...NOW})],
  kinds:{
    poopCabin:{fill:'#e9dfc3',long:cabinLong,cross:cabinCross,plan:cabinPlan},tanks:{fill:'#e4d9c0',long:tanksLong,cross:tanksCross,plan:tanksPlan},chrono:{fill:'#eadfb8',long:chronoLong,cross:chronoCross,plan:chronoPlan},
    chain:{fill:'#e0d6c0',long:chainLong,cross:(y0,y1,z,c,s,w)=>span(0,3,1).flatMap(r=>span(.4,Math.min(4,w(z+.6)),.7).map(y=>ring(s*y,z+.4+r*.45,.26,{w:1.4,c:IRON}))),plan:(x0,x1,y0,y1,s,p)=>span(.5,2.8,.6).map(r=>ring((x0+x1)/2,s*3.4,r,{w:2,c:IRON}))},
    captain:{fill:'#d7e3cf',long:(x0,x1,f,c)=>{const z=f(12);return [box(11.6,z+2.3,14.6,z+2.5,MAHOGANY),many([[[11.9,z],[11.9,z+2.3]],[[14.3,z],[14.3,z+2.3]]],{w:2.2,c:MAHOGANY}),box(12,z+2.5,14,z+2.56,'#fff',{w:.4}),many([11,15.2].map(x=>[[x,z],[x,z+1.5]]),{w:2.4,c:ELM}),books(8.7,11,z+3.4,.7,2),box(8.7,z+1.2,10.6,z+1.5,ELM,{w:.6})]},cross:(y0,y1,z,c,s,w)=>s>0?[box(-1.6,z+2.3,1.6,z+2.5,MAHOGANY),many([[[-1.3,z],[-1.3,z+2.3]],[[1.3,z],[1.3,z+2.3]]],{w:2.2,c:MAHOGANY})]:[box(-w(z+1.4)+.1,z+1.2,-w(z+1.4)+2.6,z+1.4,ELM)],plan:(x0,x1,y0,y1,s,p)=>s<0?box(9.4,-lineAt(p,12)+1.5,15.4,-lineAt(p,12)+4,'#fdf8ea',{w:.7}):[box(11.6,-1.6,14.6,1.6,MAHOGANY),ring(11,0,.5,{f:OAK}),ring(15.2,0,.5,{f:OAK}),box(9.4,lineAt(p,12)-1.6,15.4,lineAt(p,12)-2.9,'#c9a874',{w:.7})]},
    gunroom:{fill:'#dde4d3',long:(x0,x1,f,c)=>{const z=f(24);return [box(21,z+2.3,27,z+2.5,MAHOGANY),many([21.4,26.6].map(x=>[[x,z],[x,z+2.3]]),{w:2.4,c:MAHOGANY}),span(21.8,26.6,1.2).map(x=>[box(x-.35,z+1.2,x+.35,z+1.4,ELM,{w:.5}),many([[[x,z],[x,z+1.2]]],{w:1.4,c:ELM})])]},cross:(y0,y1,z,c,s)=>s>0?[box(-1.5,z+2.3,1.5,z+2.5,MAHOGANY),many([[[-1.2,z],[-1.2,z+2.3]],[[1.2,z],[1.2,z+2.3]]],{w:2.2,c:MAHOGANY})]:'',plan:(x0,x1,y0,y1,s)=>s<0?'':[box(21,-1.5,27,1.5,MAHOGANY),span(21.8,26.6,1.2).map(x=>[ring(x,2.3,.42,{f:OAK,w:.6}),ring(x,-2.3,.42,{f:OAK,w:.6})])]},
    sick:{fill:'#e9dfe6',long:(x0,x1,f,c)=>[cot(76,f(77)),box(77,f(77),82,f(77)+1.5,OAK),many([[[78.6,f(77)],[78.6,f(77)+1.5]],[[80.3,f(77)],[80.3,f(77)+1.5]]],{w:.6})],cross:(y0,y1,z,c,s,w)=>[box(s*(w(z+.8)-1.8),z,s*(w(z+.8)-.1),z+1.5,OAK),s>0?area(round([[-1.1,z+3],[-.7,z+2.1],[.7,z+2.1],[1.1,z+3],[0,z+2.6]],4),'#e7dcc2',{w:.7}):''],plan:(x0,x1,y0,y1,s,p)=>[area([[75.8,s*(lineAt(p,75.8)-1.4)],[83,s*(lineAt(p,83)-1.4)],[83,s*(lineAt(p,83)-2.6)],[75.8,s*(lineAt(p,75.8)-3)]],OAK,{w:.7}),box(76.4,s*1.4,82,s*3.1,'#e7dcc2',{w:.7})]}},
  batteries:[
    {id:'sixPounders',deck:U,ports:[18.4,69.1],gun,metal:BRASS,...port,...NOW},{id:'ninePounders',deck:U,ports:[28.6],gun:{long:6.6,k:.8,shot:9},metal:BRASS,...port,...NOW},{id:'shutPorts',deck:U,ports:[38.9,49.2,59.4],empty:[38.9,49.2,59.4],...port,racks:false,...NOW},
    {id:'carronades',deck:O,ports:PORTS.slice(1,5),lid:false,gun:{long:4.6,k:.82,shot:18,carronade:true},...port,...NEW},{id:'longSixes',deck:O,ports:[18.4,69.1],empty:[18.4],lid:false,gun,...port,...NEW}],
  fixtures:[
    {id:'wheel',kind:'wheel',x:10.2,deck:U,k:.85,...NOW},{id:'wheel',kind:'wheel',x:9.3,deck:O,k:.85,...NEW},{id:'tiller',kind:'tiller',x0:-1.4,x1:3.4,deck:U,high:2,plan:false,...NOW},{id:'tiller',kind:'tiller',x0:-2.4,x1:7,deck:O,high:3.4,...NEW},
    {id:'capstan',kind:'capstan',x:21,deck:O,short:true,...NEW},{id:'windlass',kind:'windlass',x:79,deck:U,half:4.4,...NOW},...twice({id:'handPumps',kind:'handPumps',x:34.9}),...twice({id:'bitts',kind:'bitts',x:30.5,half:2,k:.35,h:3.2}),...twice({id:'bitts',kind:'bitts',x:70.4,half:2,k:.35,h:3.2}),{id:'bitts',kind:'bitts',x:79.9,deck:O,half:1.2,k:.4,h:3.4,...NEW},
    {id:'galley',kind:'stove',x:64.3,k:.52,wide:3.6,deck:L,funnel:U,...NOW},{id:'galley',kind:'stove',x:64.3,k:.52,wide:3.6,deck:L,funnel:O,...NEW},...twice({id:'bell',kind:'bell',x:72,k:.8}),
    {id:'captainSkylight',kind:'skylight',x:13.6,l:2.8,deck:U,...NOW},{id:'gunroomSkylight',kind:'skylight',x:23.8,l:6,deck:U,...NOW},{id:'poopSkylight',kind:'skylight',x:2.2,l:3.4,deck:'poop',...NOW},{id:'companion',kind:'companion',x:18.1,deck:U,...NOW},{id:'companion',kind:'companion',x:26.2,deck:O,...NEW},
    {id:'compass',x:8.8,deck:'poop',...NOW,long:q=>{const z=lineAt(v.poop,8.8);return [line([[8.8,z],[8.8,z+3.6]],{w:3.4,c:ELM}),ring(8.8,z+4.2,.75,{f:BRASS}),ring(8.8,z+4.2,.42,{f:'#fdf8ea',w:.5})]},plan:()=>[ring(8.8,0,.8,{f:BRASS}),ring(8.8,0,.5,{f:'#fdf8ea',w:.5})],cross:()=>''},
    {id:'poopLadders',x:13,deck:U,...NOW,long:()=>{const z=lineAt(v.upperDeck,13),t=lineAt(v.poop,12);return [line([[12.1,t],[14,z]],{w:2,c:ELM}),many(span(.15,.9,.15).map(k=>{const p=between([12.1,t],[14,z],k);return [[p[0]-.1,p[1]],[p[0]+.7,p[1]]]}),{w:1.6,c:ELM})]},plan:()=>[1,-1].map(s=>[box(12.1,s*6.6,14.1,s*8.5,'#c9a874'),many(span(12.5,13.8,.45).map(x=>[[x,s*6.6],[x,s*8.5]]),{w:.8}),box(14.1,s*6.8,15.3,s*8.5,OAK)]),cross:()=>''},
    {id:'spareSpars',x:54,near:11.6,deck:U,...NOW,long:()=>'',cross:(q,{z,x})=>{const f=z(U,x);return [1,-1].map(s=>spare.map(([y,r])=>ring(s*y,f+.9,r,{f:'#d9bd8c'})))},plan:()=>[1,-1].map(s=>spare.map(([y,r],i)=>pole([43+i,s*y],[66-i*2,s*y],r*24,r*16)))},
    {id:'boatGun',x:86.2,at:86,near:.9,deck:'forecastle',...NOW,long:()=>boatGun(),plan:()=>[box(84.2,-.7,87.8,.7,'#8c5a2b'),area([[84.5,-.42],[88,-.3],[88,.3],[84.5,.42]],BRASS)],cross:(q,{z,x})=>{const f=z('forecastle',x);return [box(-.8,f+.2,.8,f+.9,'#8c5a2b'),ring(0,f+1.5,.42,{f:BRASS}),ring(0,f+1.5,.2,{f:'#111'})]}}],
  plans:{
    top:{name:'Poop, forecastle and boats',decks:['poop','forecastle'],below:U,waist:o=>o.alt?O:U,boats:true,outside:true,half:upperHalf,wall:.5,knees:false,
      over:o=>o.alt?'':[part('whaleboats',SKIDS.map(x=>box(x-.35,-halfAt(v.section(x),18),x+.35,halfAt(v.section(x),18),OAK)),skids.map(b=>boatPlanSharp(b.x,b.y,b.l,2.9)),[1,-1].map(s=>{const y=s*(halfAt(v.section(12),18)+3.4);return [2.4,19.6].map(x=>line([[x,s*halfAt(v.section(x),18)],[x+1.3,y]],{w:3,c:'#6b6256'})).concat(boatPlanSharp(quarter.x,y,quarter.l,2.6))})),part('jollyBoat',[1,-1].map(s=>line([[-4.4,s*3.6],[-9.6,s*3.6]],{w:3,c:'#6b6256'})),`<g transform="rotate(90 -78 0)">${boatPlan(-14.8,0,14,2.2,'#d5c9ac')}</g>`)]},
    upper:{name:'Upper deck with the poop cabin',decks:[U,O],boats:o=>false,half:upperHalf,wall:.5,knees:false},
    lower:{name:'Lower deck',decks:[L],half:v.planAt(LEVEL,1.5,2.4,87.6),wall:.7},hold:{name:'Hold',decks:[],below:L,floor:true,half:v.planAt(LEVEL,-1,2.4,87),wall:.7,knees:false,masts:true}},
  boats:[{x:41,z:15.2,l:28,wide:7,y:0,f:'#dccfae',...NOW},{x:42.6,z:17,l:23.5,wide:5.4,y:0,f:'#c9b98f',...NOW}],
  rig:v.rigged,sprit:{...sprit,low:v.spars.bowsprit,from:9,show:22,boom:v.spars.jibboom,boomFrom:24,yard:v.spars.spritsailYard,mainStay:[77,19.6],bob:[[24,90.2,8.8]],gammon:{f:[15],x:96,z:17.4},striker:7,strikerTo:[92.6,16],heel:[sprit.x,sprit.z]},
  gaff:{feet:v.guessed.gaff.feet,thick:v.guessed.gaff.thick,up:.62,drop:3.4,clear:7.4,boom:v.guessed.boom},taff:-5,men:[[23,L],[55,L],[15.6,U],[46,L]],
  stripped:{dressed:true,rig:v.asBuilt,gaff:{on:'main',feet:v.spars.gaff.feet,thick:v.spars.gaff.thick,up:.62,drop:4.4,clear:7.6,boom:{...v.spars.boom,rise:2.4}}},
  rudder:{shape:v.rudder,wide:1.7,irons:[2.2,7,11.7],f:'#4a4238'},marks:true,
  hawse:[[88.1,13.15],[89,13.15]],anchor:{at:[81.6,15.6],long:7.6,cable:.42},cathead:[84.8,19.4],fenders:[],
  catheadSide:()=>[area([[84.2,16.6],[84.9,16.6],[86.7,20.3],[86.1,20.6],[84.2,18.6]],OAK),line([[85.9,20.2],[86.6,19.9]],{w:.9})],
  head,figure:figurehead,sternFace,lanterns:()=>[],ensign:o=>british(o.alt?[-5.4,43]:[-6.8,42],14,{white:true}),over,longOver:o=>o.alt?'':[part('whaleboats',SKIDS.map(x=>box(x-.35,v.railVoyage(x),x+.35,21.2,OAK)),whaler(skids[0].x,skids[0].z,skids[0].l)),part('jollyBoat',jolly()),part('rail',poopRail())],
  crossExtra:(x,o,{curve,rail})=>{
    const low=v.section(x)[0][1],dead=low>.4?part('keel',box(-.5,0,.5,low+.1,'#b98d5d',{w:.7})):''
    if(o.alt)return dead
    const w=curve.at(-1)[0],out=[dead],shell=(y,z,k,f='#4d463c')=>area(round([[y-k,z+2.1],[y-k*.9,z+.9],[y-k*.4,z+.15],[y,z],[y+k*.4,z+.15],[y+k*.9,z+.9],[y+k,z+2.1]],5),f,{w:1.1}),full=(b,x)=>2.9*Math.sqrt(Math.max(.05,1-((x-b.x-b.l/2)/(b.l/2))**2))
    if(x>12&&x<75.6)out.push(part('rail',[1,-1].map(s=>area([[s*(w-1.1),rail+.4],[s*(w+.2),rail+.4],[s*(w+.2),rail+1.7],[s*(w-1.1),rail+1.7]],'#d8cdb2',{w:.7}))))
    if(x>skids[0].x+.6&&x<skids[0].x+skids[0].l-.6)out.push(part('whaleboats',box(-w,20.6,w,21.2,OAK),[1,-1].map(s=>box(s*w,rail,s*(w-.5),20.6,OAK)),skids.map(b=>shell(b.y,b.z,full(b,x)))))
    if(x>quarter.x+.8&&x<quarter.x+quarter.l-.8)out.push(part('whaleboats',[1,-1].map(s=>[line(round([[s*w,rail-1],[s*(w+.3),23],[s*(w+3.4),24]],4),{w:2.6,c:'#6b6256'}),line([[s*(w+3.4),24],[s*(w+3.4),quarter.z+2]],{w:.8,c:ROPE}),shell(s*(w+3.4),quarter.z,full(quarter,x)*.9)])))
    return out
  },
  headPlan:()=>[area([[91,.5],[97.6,.35],[97.6,-.35],[91,-.5]],'#4a4238'),[1,-1].map(s=>carved([[87.2,s*5.2],[90.6,s*3.2],[94,s*1.8],[97.2,s*.5]],2.4,'#8a7a5c'))]}
function boatPlanSharp(x,y,l,w){return [area(round([[x,y],[x+l*.12,y+w*.55],[x+l*.32,y+w*.95],[x+l*.5,y+w],[x+l*.68,y+w*.95],[x+l*.88,y+w*.55],[x+l,y],[x+l*.88,y-w*.55],[x+l*.68,y-w*.95],[x+l*.5,y-w],[x+l*.32,y-w*.95],[x+l*.12,y-w*.55],[x,y]],4),'#cbbd9c',{w:1}),many([.2,.35,.5,.65,.8].map(t=>{const k=w*.95*Math.sqrt(1-((t-.5)*2)**2);return [[x+l*t,y-k],[x+l*t,y+k]]}),{w:2,c:OAK}),line([[x+.6,y],[x+l-.6,y]],{w:.8,c:ELM})]}
export const ship=shipyard(spec)
/** The poop cabin, a shelf of chronometers and the figurehead, enlarged. */
const shelfPiece=()=>[box(-3.2,-.1,3.2,.5,'#e0c48c',{w:.9}),dots(span(-3,3,.12).map((x,i)=>[x,.12+(i%3)*.12]),{w:.7,c:'#a9773a'}),[-2.1,0,2.1].map(x=>[box(x-.8,.12,x+.8,1.5,MAHOGANY),box(x-.68,1.3,x+.68,1.42,'#5d3a20',{w:.4}),ring(x,2.2,.62,{f:BRASS}),ring(x,2.2,.5,{f:'#fdf8ea',w:.5}),many(span(0,11,1).map(i=>{const a=i*Math.PI/6;return [[x+.4*Math.cos(a),2.2+.4*Math.sin(a)],[x+.47*Math.cos(a),2.2+.47*Math.sin(a)]]}),{w:.6}),line([[x,2.2],[x+.12,2.55]],{w:1}),line([[x,2.2],[x-.28,2.3]],{w:.8}),line([[x-.75,1.5],[x-.62,2.2]],{w:1.2,c:BRASS}),line([[x+.75,1.5],[x+.62,2.2]],{w:1.2,c:BRASS})])]
const cabinPiece=()=>`<g transform="translate(-31 0)">${[box(-2.35,-7.4,8.5,4.37,'#e9dfc3'),cabinPlan(0,0,0,0,1)].flat(9).join('')}</g>`
export const enlarged=()=>fittings(spec,[['cabin','poopCabin','The poop cabin from above · Die Poopkajüte von oben',[-5,5],-7.6,cabinPiece(),11.2,4.6],['watches','chronometers','Chronometers in sawdust · Chronometer in Sägemehl',[-1,1],-.4,shelfPiece(),6.8,3.2],['dog','figurehead','Figurehead · Galionsfigur',[-1,1],-2.2,dog([-.2,0],1),5,1.9],gunPiece(ship,{...spec.batteries[1]},'Brass nine-pounder · Neunpfünder aus Messing')])
