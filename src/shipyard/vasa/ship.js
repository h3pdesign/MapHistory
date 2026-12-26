import {INK,IRON,ROPE,line,area,areas,many,box,ring,span,dots,part,pole,rope,square,between} from '../../resolution/pen.js'
import {round,lineAt,halfAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {cask,strip} from '../stores.js'
import {rigging} from '../rig.js'
import {DEEP,foliage,GOLD,rail as carved} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import {gallery,leaping,RED,rampant,sternFace,swedish,warrior} from './carving.js'
import * as v from './plan.js'

/** The Vasa for the drawings in ../draw.js: under sail as she was meant to be in 1628. o.alt shows her as she stands in the museum. */
const {sx,sz,masts,rise,spars}=v
const TAR='#8a5430',WALE='#6f4024',OLD='#5d4532',BRICK='#a65b41',ELM='#8a6234',OAK='#a98250'
const px=l=>l.map(([x,y])=>[sx(x),sz(y)]),curve=(l,k=4)=>round(px(l),k)
const old=(o,f)=>o.alt?OLD:f
/** The museum shows bare oak, darkened by 333 years in the mud: every colour becomes a brown of the same lightness. */
const aged=(o,svg)=>o.alt?[svg].flat(9).join('').replace(/#(\w\w)(\w\w)(\w\w)\b/g,(_,...c)=>{const l=(parseInt(c[0],16)*.35+parseInt(c[1],16)*.5+parseInt(c[2],16)*.15)/255;return '#'+[[44,196],[30,150],[20,108]].map(([a,b])=>Math.round(a+(b-a)*l).toString(16).padStart(2,'0')).join('')}):svg
const outline=()=>[...v.counter,[-10.9,62.4],[-9.8,54.8],...v.railLine.slice(1),[v.beak+.3,sz(352)],[v.stem[0][0]-2.4,sz(347)],...v.stem,...v.keelShape.slice(0,-4).reverse(),...v.post]
const wale=(z,k=1,f)=>({low:x=>z-.6+rise(x)*k,high:x=>z+.6+rise(x)*k,planks:2,rows:2,f})
/** Lower edge of the painted bulwark: the ship was red from here up. */
const painted=x=>31.4+rise(x)*1.02

/* ---- beakhead ---- */
const upper=curve([[1330,338],[1405,342],[1450,335],[1500,322],[1560,303],[1590,285]]),middle=curve([[1335,372],[1405,374],[1450,366],[1500,352],[1550,331],[1592,306]]),lower=curve([[1335,408],[1400,404],[1450,390],[1500,374],[1550,350],[1600,318]])
const knee=()=>[...curve([[1318,455],[1360,446],[1405,430],[1450,408],[1500,395],[1550,365],[1590,340],[1606,312]]),...[...lower].reverse()]
/** Roman emperors stood along the beakhead, ten on each side. */
const emperors=[1348,1372,1396,1420,1444,1468,1491,1513,1535,1556]
const headOf=()=>[area(knee(),TAR,{w:1.2}),many([curve([[1330,446],[1405,418],[1500,384],[1580,336]]),curve([[1335,430],[1405,410],[1500,379],[1580,328]])],{w:.7,c:DEEP}),area([...upper,...[...middle].reverse()],RED,{w:1}),area([...middle,...[...lower].reverse()],'#9c2a25',{w:1}),
  emperors.map((X,i)=>{const x=sx(X),z=lineAt(middle,x)+.15;return warrior([x,z],(lineAt(upper,x)-z)/6.9,{robe:i%2?'#dfe4e6':GOLD,cape:i%2?'#8f2d52':'#2f5f9e',hat:'#3f6b45'})}),
  span(1356,1560,34).map(X=>{const x=sx(X);return line([[x,lineAt(lower,x)],[x,lineAt(middle,x)]],{w:3,c:GOLD})}),foliage(curve([[1345,391],[1405,390],[1500,364],[1570,335]]),.55,GOLD),[upper,middle,lower].map(l=>carved(l,3,GOLD))]
const figureOn=o=>aged(o,leaping([188.4,31.6],1.05))

/* ---- inside ---- */
const bricks=(x0,x1,a,b)=>[box(x0,a,x1,b,BRICK,{w:.8}),many(span(a+.5,b-.2,.5).map(z=>[[x0,z],[x1,z]]).concat(span(0,Math.floor((b-a)/.5)-1,1).flatMap(r=>span(x0+(r%2?.9:.45),x1-.2,.9).map(x=>[[x,a+r*.5],[x,Math.min(b,a+r*.5+.5)]]))),{w:.4,c:'#e6cfa3'})]
const fire=(x,z)=>[many([[[x-1.6,z+.2],[x+1.4,z+.6]],[[x-1.4,z+.6],[x+1.6,z+.2]]],{w:5,c:'#5b4030'}),area(round([[x-1.2,z+.6],[x-.8,z+2.1],[x-.2,z+1.1],[x+.4,z+2.6],[x+.8,z+1.3],[x+1.3,z+.6]],3),'#e07a32',{w:.6})]
const kettle=(x,z,hang)=>[line([[x,hang],[x,z+2.4]],{w:1,c:IRON}),line(round([[x-1.3,z+1.2],[x,z+2.5],[x+1.3,z+1.2]],4),{w:.9,c:IRON}),area(round([[x-1.4,z+1.3],[x-1.5,z],[x,z-.7],[x+1.5,z],[x+1.4,z+1.3]],4),'#5a4a3c',{w:.9})]
const G={x0:77.7,x1:85.5,half:4.7}
const galley={id:'galley',at:81.6,near:4,deck:'floor',
  long:(q,{z})=>{const f=z('floor',81),t=sz(436);return [box(G.x0,f,G.x1,t,'#e9cdb8',{w:.6}),bricks(G.x0,G.x1,f,f+1),bricks(G.x0,G.x0+.9,f+1,t),bricks(G.x1-.9,G.x1,f+1,t),line([[G.x0+.8,f+8.6],[G.x1-.8,f+8.6]],{w:3,c:IRON}),fire(81.6,f+1),kettle(81.6,f+4.2,f+8.6)]},
  cross:(q,{z,x})=>{const f=z('floor',x),t=z('gunDeck',x)-2,h=G.half;return [box(-h,f,h,t,'#e9cdb8',{w:.6}),bricks(-h,h,f,f+1),bricks(-h,-h+.9,f+1,t),bricks(h-.9,h,f+1,t),line([[-h+.8,f+8.6],[h-.8,f+8.6]],{w:3,c:IRON}),fire(0,f+1),kettle(0,f+4.2,f+8.6)]},
  plan:()=>[box(G.x0,-G.half,G.x1,G.half,BRICK),many([...span(G.x0+.9,G.x1-.2,.9).map(x=>[[x,-G.half],[x,G.half]]),...span(-G.half+.5,G.half-.2,.5).map(y=>[[G.x0,y],[G.x1,y]])],{w:.4,c:'#e6cfa3'}),box(G.x0+.9,-G.half+.9,G.x1-.9,G.half-.9,'#5c4a36'),ring(81.6,0,1.5,{f:'#5a4a3c'}),ring(81.6,0,1.1,{w:.7,c:'#9aa0a3'})]}
/** Whipstaff: a lever that stands in a slot of the deck and pushes the tiller below to the side. */
const whip={id:'whipstaff',x:29.8,deck:'upperDeck',
  long:()=>[pole([29.5,sz(365)],[29.9,sz(268)],6,4),box(28.6,sz(347),31,sz(339),OAK,{w:.8}),ring(29.7,sz(343),.5,{f:IRON})],
  cross:(q,{z})=>{const d=z('upperDeck',29.8);return [pole([.8,d-2.9],[-2,d+8.8],6,4),box(-1.6,d-.7,1.6,d+.2,OAK,{w:.8}),ring(0,d-.2,.5,{f:IRON})]},
  plan:()=>[box(28.6,-1.6,31,1.6,OAK),box(29.4,-1.2,30.2,1.2,'#3a2f26',{w:.6}),ring(29.8,0,.35,{f:ELM})]}
const tiller={id:'tiller',x:14,at:14,near:13,deck:'gunDeck',long:()=>line(px([[112,348],[180,341],[262,350],[346,363]]),{w:7,c:ELM}),cross:(q,{z,x})=>[box(-.35,lineAt(px([[112,348],[180,341],[262,350],[346,363]]),x)-.4,.35,lineAt(px([[112,348],[180,341],[262,350],[346,363]]),x)+.4,ELM)],plan:()=>area([[-1,-.5],[29.4,-.3],[29.4,.3],[-1,.5]],ELM)}
/** A pump: a bored trunk from the bottom of the ship up to the deck, with a lever. */
const pump=(x,deck,lever=true)=>({id:'handPumps',x,at:x,near:1.2,deck,long:(q,{z})=>{const d=z(deck,x),low=lineAt(v.keelson,x)-1.4;return [pole([x,low],[x,d+3.6],15,15,OAK),many(span(low+2,d+3,3).map(h=>[[x-.62,h],[x+.62,h]]),{w:1.4,c:IRON}),lever?line([[x,d+3.8],[x+8,d+4.6]],{w:2.6,c:ELM}):'']},cross:(q,{z})=>{const d=z(deck,x);return pole([2.6,lineAt(v.keelson,x)],[2.6,d+3.6],15,15,OAK)},plan:()=>[ring(x,2.6,.7,{f:OAK}),ring(x,2.6,.26,{f:INK})]})
/** Great timber posts with sheaves, on which the heavy yards were hoisted. */
const knights=(x,deck,foot,h)=>({id:'knights',x,at:x,near:1.2,deck,long:(q,{z})=>{const d=z(deck,x);return [box(x-.7,z(foot,x),x+.7,d+h,OAK),dots([.8,1.6,2.4].map(k=>[x,d+h-k]),{w:5,c:INK}),box(x-.9,d+h,x+.9,d+h+1.1,ELM)]},cross:(q,{z})=>{const d=z(deck,x);return [1,-1].map(s=>[box(s*1.8,z(foot,x),s*3,d+h,OAK),dots([.8,1.6,2.4].map(k=>[s*2.4,d+h-k]),{w:5,c:INK}),box(s*1.6,d+h,s*3.2,d+h+1.1,ELM)])},plan:()=>[1,-1].map(s=>box(x-.7,s*1.8,x+.7,s*3,OAK))})

/* ---- rooms ---- */
const hold=(id,x0,x1,kind,more)=>({id,deck:'floor',top:'orlop',x0,x1,kind,...more}),low=(id,x0,x1,y0,y1,kind,more)=>({id,deck:'orlop',x0,x1,y0,y1,kind,...more})
const herms=(x0,x1,f,c)=>[many(span(x0+1.2,x1-.6,2.4).map(x=>[[x,f(x)+.2],[x,c(x)-.3]]),{w:5,c:DEEP}),many(span(x0+1.2,x1-.6,2.4).map(x=>[[x,f(x)+.2],[x,c(x)-.3]]),{w:3.4,c:'#c98a4c'}),span(x0+1.2,x1-.6,2.4).map(x=>ring(x,c(x)-1.1,.34,{f:'#e6bfa0',w:.6}))]
const kinds={
  cabin1628:{fill:'#d5b083',long:(x0,x1,f,c)=>{const w=x=>f(x);return [herms(x0,x1,f,c),span(x0+.6,x1-5,6.2).map(x=>[box(x,w(x+2),x+4.8,w(x+2)+1.5,'#a87445',{w:.8}),many([1.6,3.2].map(k=>[[x+k,w(x+2)],[x+k,w(x+2)+1.5]]),{w:.6}),box(x,w(x+2)+1.5,x+4.8,w(x+2)+1.75,OAK,{w:.6})]),box((x0+x1)/2-2.6,w((x0+x1)/2)+2.5,(x0+x1)/2+2.6,w((x0+x1)/2)+2.75,ELM,{w:.8})]},
    cross:(a,b,z,c,s,wide)=>{const e=Math.min(b,wide(z+1));return [many(span(1.4,e-.6,2.4).map(y=>[[s*y,z+.2],[s*y,c-.3]]),{w:3.4,c:'#c98a4c'}),box(s*(e-1.9),z,s*e,z+1.6,'#a87445',{w:.8})]},
    plan:(x0,x1,y0,y1,s,p)=>{const e=x=>Math.max(1,lineAt(p,x)-1.5);return [area([[x0+.3,s*e(x0)],[x1-.3,s*e(x1)],[x1-.3,s*(e(x1)-1.9)],[x0+.3,s*(e(x0)-1.9)]],'#a87445',{w:.8}),many(span(x0+1.5,x1-1,2.4).map(x=>[[x,s*e(x)],[x,s*(e(x)-1.9)]]),{w:.7}),box((x0+x1)/2-3.4,-1.7,(x0+x1)/2+3.4,1.7,ELM,{w:.8})]}},
  // Smaller barrels than usual: the hold under the orlop is only four feet high.
  barrels:{fill:'#e9dcbb',long:(x0,x1,f,c)=>[0,1].flatMap(t=>span(x0+.3+(t?1.6:0),x1-3.4-(t?1:0),3.5).map(x=>{const z=Math.max(f(x),f(x+3.2))+.95+t*1.6;return z+.9<c(x+1.6)?cask(x,z,3.2,.92):''})),plan:(x0,x1,y0,y1,s,p)=>span(x0+.3,x1-3.3,3.5).flatMap(x=>span(1.2,Math.abs(y1)-1,2).filter(y=>y+1.4<lineAt(p,x+1.6)).map(y=>cask(x,s*y,3.2,.92))),cross:(a,b,z,c,s,wide)=>[0,1].flatMap(t=>span(a+1.2+t,Math.min(b,wide(z+1))-1,2).map(y=>z+.95+t*1.6+.9<c?[ring(s*y,z+.95+t*1.6,.92,{f:'#b98f58',w:.7}),ring(s*y,z+.95+t*1.6,.7,{w:.5})]:''))},
  chests:{fill:'#e6d7b4',long:(x0,x1,f)=>span(x0+.4,x1-3,3.6).map((x,i)=>{const z=f(x+1.4);return [box(x,z,x+2.8,z+1.6,i%2?OAK:'#8c5a2b',{w:.7}),line([[x,z+1.15],[x+2.8,z+1.15]],{w:.7}),dots([[x+1.4,z+.95]],{w:1.8,c:INK})]}),plan:(x0,x1,y0,y1,s)=>span(x0+.4,x1-3,3.6).map((x,i)=>box(x,y0+s*.5,x+2.8,y0+s*2,i%2?OAK:'#8c5a2b',{w:.7}))}}

/* ---- rig ---- */
const R0=()=>rigging(spec)
/** The three-cornered sail of the mizzen mast on its long slanting yard. */
const lateen=(key,o)=>{
  const r=R0(),up=spars.lateenYard,c=Math.cos(.818),s=Math.sin(.818),at=f=>[masts.mizzen-1-f*c,78+f*s],peak=at(39.6),tack=at(-37.8),clew=[-3.4,53.5]
  return [r.cloth(key+'mizzen',[[peak[0]+.6,peak[1]-1],[tack[0]-1.4,tack[1]+1],[tack[0]-1.8,tack[1]+.2],clew],{bulge:1.4}),line([between(peak,clew,.93),between(tack,clew,.1)],{w:1.3,c:'#cdbf9f'}),many(span(-36,38,2.2).map(f=>[at(f),[at(f)[0]-.5,at(f)[1]-1.4]]),{w:.8,c:ROPE}),rope(clew,[-10.5,60],.9),up&&'']
}
const S1={x:141.8,z:20.2,slope:.363},on=(f,over=0)=>[S1.x+f*Math.cos(S1.slope)-over*Math.sin(S1.slope),S1.z+f*Math.sin(S1.slope)+over*Math.cos(S1.slope)],E=on(80),Y=[on(55)[0],on(55)[1]-2]
const spritTop=(R,o)=>part('spritTop',pole([E[0]-.4,E[1]+1],[E[0]-.4,E[1]+34],8,3),area([[E[0]-3.2,E[1]+2.8],[E[0]+2.4,E[1]+2.8],[E[0]+1.6,E[1]+1.4],[E[0]-2.4,E[1]+1.4]],RED,{w:.9}),many(span(-2.6,1.8,.7).map(k=>[[E[0]+k,E[1]+2.7],[E[0]+k*.85,E[1]+1.5]]),{w:1,c:GOLD}),pole([E[0]-9.5,E[1]+16],[E[0]+8.7,E[1]+16],6,6,'#6b4a2b'),[-2.8,2].map(k=>rope([E[0]+k,E[1]+2.8],[E[0]-.4,E[1]+18.6],.9)),rope([E[0]-.2,E[1]+19],[masts.fore+1,v.rigged.fore.topTree],.7),many(span(E[1]+4.4,E[1]+16,1.5).map(z=>{const t=(z-E[1]-2.8)/15.8;return [[E[0]-2.8+2.4*t,z],[E[0]+2-2.4*t,z]]}),{w:.5,c:ROPE}),swedish([E[0]+.6,E[1]+33.4],12,{staff:false}))
const flags=o=>o.alt?'':[swedish([-12.4,90],34),...['main','fore','mizzen'].map((k,i)=>swedish([masts[k]+2.2,v.rigged[k].truck-.6],[22,17,14][i],{staff:false,lean:.08}))]
const longboat=()=>{const l=39.4,x=-60,z=v.WATER-1.4;return [rope([x+l-1,z+4.4],[-7,sz(320)],1.6),area(round([[x,z+5.2],[x+.4,z+.8],[x+4,z],[x+l*.8,z],[x+l-2,z+1.6],[x+l,z+5.8],[x+l*.7,z+4.2],[x+l*.3,z+3.9]],5),'#a8703c',{w:1.2}),many([1.1,2.1,3.1].map(k=>[[x+.6,z+k+.5],[x+l*.4,z+k],[x+l-1.4,z+k+1]]),{w:.6,c:DEEP}),dots(span(x+5,x+l-7,3.6).map(q=>[q,z+4.1]),{w:3,c:INK})]}

const board=[-8.4,0,8,16,27,36,50,64,80,96,112,126,136,143,148,151.4].map(x=>[x,halfAt(v.section(x),v.railAt(x)-3)]),open=[...board,[v.beak,.4]]
const stones=(x,a,b,top)=>span(a+.5,b-.4,.95).map((y,i)=>ring(y,top-.45,.42+.07*(i%3),{f:i%2?'#8f8b80':'#a7a294',w:.5}))
const BATTERIES=[
    {id:'lowerGuns',deck:'gunDeck',ports:v.lowerPorts,w:3.1,h:3,sill:2.1,gun:{long:9.6,k:1.32,shot:24}},
    {id:'upperGuns',deck:'upperDeck',ports:v.upperPorts,w:3,h:2.9,sill:1.9,gun:{long:9.6,k:1.32,shot:24}},
    {id:'smallGuns',deck:'weatherDeck',ports:v.rounds.map(x=>x-1.1),w:2.2,h:2.2,sill:1.2,lid:false,racks:false,round:GOLD,gun:{long:6,k:.8,shot:3}},
    {id:'smallGuns',deck:'quarterDeck',ports:[10],w:1.9,h:1.9,sill:1.2,lid:false,racks:false,round:GOLD,gun:{long:4.6,k:.6,shot:1}}]
const RUDDER={shape:[...px([[107,332],[107,360],[124,470],[140,590],[156,590],[143,470],[128,345],[128,332]])],wide:3,f:TAR,irons:[-1.4,3.4,8.4,13.4,18.4,23.2]}
export const spec={
  name:'Vasa',without:['pump','wheel','bell'],length:v.stem[0][0]+.2,breadth:39.4,midship:72,water:v.WATER,reach:[4,150],stations:v.stations,bowRail:v.beak-.2,waleFrom:-1,metal:'#a9853a',
  box:{back:-16,front:176,top:72,high:186,head:210,left:480,right:2380,end:74},keel:[4.8,134.5,1.8],stem:v.stem,post:v.post,stemThick:3.4,deadwood:v.deadwood,sink:v.sink,keelSide:()=>[area(v.keelShape,OAK,{w:1.2}),many([v.keelShape.slice(0,5).map(([x,z])=>[x+4,z-1.1])],{w:.7})],
  outline,rail:v.railAt,section:v.section,floor:v.floor,keelson:v.keelson,keelsonDeep:1.5,thick:z=>1.7-.9*Math.min(1,Math.max(0,(z-14)/30)),
  rows:{bottom:14},sheer:x=>v.railAt(Math.min(v.beak-.2,x)),
  wales:[wale(9.1),wale(11.5),wale(13.9),wale(16),wale(20.8),wale(23),wale(27.3),wale(29.2),wale(30.8)].map(w=>({...w,f:o=>old(o,WALE)})),
  colours:o=>o.alt?{wood:'#6b503a',bottom:'ice',lid:'#5d4532',shut:'#5d4532',seam:'#3f2e20',upperSeam:'#3f2e20'}:{wood:TAR,bottom:'ice',lid:RED,shut:RED,seam:'#5b3218',upperSeam:'#7a1f1a',bands:[[painted,()=>70,RED]]},
  mouldings:o=>[0,1.7,3.4].map(k=>({z:x=>Math.max(painted(x)+.2,v.railAt(Math.min(v.beak-.2,x))-.4-k),w:k?2:3.4,c:old(o,'#dfb53f'),gold:false})),
  decks:[
    {id:'orlop',line:v.orlop,from:6.5,to:147,beam:.9,plank:.25,light:true,step:7.7},
    {id:'gunDeck',line:v.gunDeck,from:2.8,to:154,beam:1.3,plank:.3,step:5.3},
    {id:'upperDeck',line:v.upperDeck,from:-2.6,to:156.6,beam:1.1,plank:.3,step:5.3},
    {id:'weatherDeck',line:v.weatherDeck,from:36.2,to:v.beak,beam:.8,plank:.25,step:5.3},
    {id:'upperCabinDeck',line:v.upperCabin,from:-6.4,to:27.9,beam:.6,plank:.2,step:4,f:'#ead2a8'},
    {id:'helmRoof',line:v.helmRoof,from:28.2,to:36.3,beam:.5,plank:.2,step:3,light:true},
    {id:'quarterDeck',line:v.quarterDeck,from:-8.6,to:27.9,beam:.6,plank:.2,step:4,light:true},
    {id:'poop',line:v.poop,from:-9.4,to:3.8,beam:.5,plank:.2,step:3,light:true}],
  hatches:[{decks:['gunDeck'],x0:19.4,x1:23.4,h:1.6,kind:'ladder'},{decks:['upperDeck'],x0:38,x1:41,h:1.6,kind:'ladder'},{decks:['upperDeck'],x0:60.6,x1:64,h:2,kind:'ladder'},{id:'mainHatch',decks:['gunDeck','orlop'],x0:87.4,x1:91.6,h:3.2,kind:'grate'},{decks:['weatherDeck'],x0:92.2,x1:95.2,h:1.7,kind:'ladder'},{decks:['gunDeck','orlop'],x0:61,x1:64.6,h:2.2,kind:'grate'},{decks:['upperDeck'],x0:132,x1:135,h:1.6,kind:'ladder'},{id:'foreHatch',decks:['gunDeck','orlop'],x0:115.6,x1:119,h:2.4,kind:'grate'},{id:'waistGrating',decks:['weatherDeck'],x0:54,x1:66,h:4,kind:'grate'},{id:'waistGrating',decks:['weatherDeck'],x0:77,x1:91,h:4,kind:'grate'},{id:'waistGrating',decks:['weatherDeck'],x0:98,x1:112,h:4,kind:'grate'}],
  rooms:[
    hold('breadRoom',17,30.3,'bread',{name:['Dry food']}),hold('magazine',30.3,48,'powder',{name:['Powder'],size:14}),hold('hold',48,58.9,'barrels'),hold('hold',58.9,70,'barrels'),
    hold('hold',93.4,104.7,'barrels',{name:['Hold'],size:16}),hold('hold',104.7,114.9,'barrels'),hold('cables',114.9,125.8,'cables',{name:['Cables']}),hold('hold',125.8,134,'barrels'),
    low('sailRoom',26,36.4,3,99,'sails',{name:['Sail','locker']}),low('orlopStores',38,58.4,5.5,99,'store',{both:true,name:['Stores']}),low('orlopStores',96,113,5.5,99,'store',{both:true,name:['Stores']}),low('orlopStores',122,140,4,99,'store',{both:true}),
    {id:'mess',deck:'gunDeck',x0:101,x1:126,y0:6.5,y1:99,both:true,kind:'mess',open:'both'},{id:'chests',deck:'gunDeck',x0:142,x1:152,y0:2,y1:99,both:true,kind:'chests',open:'both'},{id:'chests',deck:'upperDeck',x0:146,x1:154,y0:2,y1:99,both:true,kind:'chests',open:'both'},{id:'mess',deck:'upperDeck',x0:73,x1:98,y0:6.5,y1:99,both:true,kind:'mess',open:'both'},
    {id:'sternGallery',deck:'upperDeck',x0:-2.6,x1:3.9,kind:'steerage',hides:true},{id:'greatCabin',deck:'upperDeck',x0:3.9,x1:27.8,kind:'cabin1628',hides:true,name:['Great cabin'],size:12},{id:'helmRoom',deck:'upperDeck',x0:27.8,x1:36.3,kind:'plain',hides:true},
    {id:'upperCabin',deck:'upperCabinDeck',x0:-5.8,x1:27.8,kind:'cabin1628',hides:true,name:['Upper cabin'],size:12},{id:'poopCabin',deck:'quarterDeck',x0:-8.2,x1:3.8,kind:'cabin',hides:true,name:['Cabin'],size:9}],
  kinds,
  batteries:BATTERIES,
  fixtures:[
    {id:'capstan',kind:'capstan',x:sx(524),deck:'gunDeck',foot:'orlop'},{id:'capstan',kind:'capstan',x:sx(960),deck:'upperDeck',foot:'gunDeck'},{id:'capstan',kind:'capstan',x:sx(1038),deck:'weatherDeck',foot:'upperDeck',short:true},
    whip,tiller,galley,pump(36.4,'upperDeck'),pump(69.3,'upperDeck',false),knights(66.7,'weatherDeck','gunDeck',4.4),knights(134.6,'weatherDeck','upperDeck',4.2),{id:'binnacle',kind:'binnacle',x:33.4,deck:'upperDeck'},{id:'bitts',kind:'bitts',x:130.3,deck:'gunDeck',foot:'orlop',half:3.4,k:.9,h:4}],
  plans:{
    top:{name:'Quarterdeck and weather deck',decks:['quarterDeck','helmRoof','weatherDeck'],outside:true,wall:.8,half:open},cabin:{name:'Upper cabin',decks:['upperCabinDeck'],waist:'weatherDeck',wall:.8,half:open},
    upper:{name:'Upper gun deck and great cabin',decks:['upperDeck'],wall:1.2},lower:{name:'Lower gun deck',decks:['gunDeck'],wall:1.6},orlop:{name:'Orlop',decks:['orlop'],wall:1.6,knees:false},hold:{name:'Hold',decks:[],below:'orlop',floor:true,half:v.holdOutline.map(([x,h])=>[x,Math.max(.4,h-1.2)]),wall:.8,knees:false}},
  rig:v.rigged,sprit:{...S1,low:spars.bowsprit,from:10,show:44,yard:spars.spritsailYard,mainStay:[139,37],gammon:{f:[27,31],x:170,z:lineAt(lower,170)-1},heel:[S1.x,S1.z],extra:spritTop},
  gaff:{feet:41,tail:39.9,thick:16,up:.818,drop:9.6,clear:0},taff:-8,men:[[60,'weatherDeck'],[106,'upperDeck'],[60,'gunDeck'],[54,'orlop'],[88,'floor']],
  ownRig:{spanker:lateen,spritsail:()=>[pole([Y[0]-17.2,Y[1]],[Y[0]+17.2,Y[1]],11,11,'#6b4a2b'),rope(Y,on(55),2)]},
  jib:false,studding:false,marks:false,
  // Ballast stones under the floor of the hold, and the solid timber above the keel at the stern.
  longBehind:()=>part('ballast',span(19,148,1).flatMap((x,i)=>{const top=lineAt(v.floor,x)-.45,low=lineAt(v.keelson,x);return [0,1,2].filter(r=>top-.45-r*.8>low).map(r=>ring(x+(r%2?.5:0),top-.45-r*.8,.44+.07*(i%3),{f:(i+r)%2?'#8f8b80':'#a7a294',w:.5}))}),strip(v.floor,.35)),
  crossExtra:(x,o,{wide})=>{const z=lineAt(v.floor,x),w=wide(z)-.1,low=v.section(x)[0][1],keel=v.sink(x);return [x>18&&x<147&&w>1.5?part('ballast',[0,1,2].flatMap(r=>{const h=z-.35-r*.85,b=wide(h-.85)-.2;return b<1.4||h-.9<lineAt(v.keelson,x)-1.4?[]:[stones(x,.9,b,h),stones(x,-b,-.9,h)]}),box(-w,z-.35,w,z,'#b98d5d',{w:.7})):'',x<24&&keel!=null&&low>keel+.3?part('keel',box(-.85,keel,.85,low+.4,OAK)):'']},
  moreSails:(R,key)=>[part('spritsail',R.cloth(key+'sprit',[[Y[0]-15.6,Y[1]-.5],[Y[0]+15.6,Y[1]-.5],[Y[0]+15.2,20],[Y[0]-15.2,20]],{bulge:1.6}),[-1,1].map(s=>ring(Y[0]+s*12.4,22.4,.7,{f:'#fff',w:.8}))),part('spritTopsail',R.cloth(key+'spritTop',[[E[0]-8.4,E[1]+15.6],[E[0]+7.6,E[1]+15.6],[Y[0]+16.4,Y[1]+1.4],[Y[0]-13,Y[1]+1.4]],{bulge:1.4}))],
  boatsSide:o=>o.alt?'':longboat(),
  rudder:RUDDER,
  hawse:[[155.4,19.6],[153.4,19.4]],anchor:{at:[143.4,33.5],long:15,cable:.8},cathead:[150.6,35.2],steps:[66],
  catheadSide:()=>[box(149.2,33.6,152,36,ELM),dots([[150,34.8],[151.2,34.8]],{w:3})],
  head:o=>aged(o,headOf()),figure:figureOn,gallery:o=>aged(o,gallery()),sternFace:o=>aged(o,sternFace()),tones:o=>o.alt?[[84,62,42],[122,94,66]]:[[126,74,44],[178,118,74]],lanterns:o=>o.alt?[]:[[-13.4,58,2.4]],ensign:flags,
  stern:o=>aged(o,[[-10.4,54.6,.78,'#d98f6a'],[-8.6,45,1.12,'#7a5a86']].map(([x,z,k,robe])=>warrior([x,z],k,{robe,cape:RED,legs:GOLD}))),
  headPlan:()=>[area([[158,1.4],[182,1],[191,.5],[191,-.5],[182,-1],[158,-1.4]],TAR),leapingTop(),[1,-1].map(s=>[carved([[152,s*10.4],[160,s*7.6],[172,s*4.6],[184,s*2],[190,s*.7]],3),many(span(155,184,.9).map(x=>[[x,s],[x,s*Math.max(1.1,lineAt([[152,10],[160,7.2],[172,4.2],[184,1.6]],x))]]),{w:.7,c:DEEP})])],
  gallerPlan:()=>[1,-1].map(s=>[area([[-9,s*7.4],[-8,s*10.6],[-3,s*12.8],[6,s*13.4],[15.5,s*13.6],[15.5,s*11],[-8,s*8]],'#c8553d',{w:1}),ring(-6,s*9.6,2.2,{f:'#b5322c'}),ring(-6,s*9.6,.6,{f:GOLD})]),
  bowFace:(r,o)=>aged(o,[[1,-1].map(s=>[carved([[r+s*9.6,34],[r+s*6,30],[r+s*3,30.4],[r+s*1,34]],3),carved([[r+s*9.2,29],[r+s*5.6,26],[r+s*2.6,27],[r+s*.9,30.4]],3),carved([[r+s*8,24],[r+s*4.6,22.6],[r+s*2.2,24],[r+s*.8,27]],3)]),rampant([r+.3,29],1,1)]),
  stripped:{rig:v.inMuseum,paint:{mast:'#8a6a48',hoop:'#4a3828'},anchor:null,rudder:{...RUDDER,f:OLD},batteries:BATTERIES.map(b=>({...b,gun:null,round:b.round&&'#6b503a'})),keelSide:()=>area(v.keelShape,OLD,{w:1.2}),gaff:null,jib:false,studding:false,running:false,boatsSide:null,sprit:{...S1,low:spars.bowsprit,from:10,show:44,mainStay:[139,37],gammon:{f:[27,31],x:170,z:lineAt(lower,170)-1}},box:{back:-16,front:176,top:72,high:110,head:210,left:120,right:2240,end:74}}}
const leapingTop=()=>area(round([[184,1.2],[188,1.6],[192,1],[194,0],[192,-1],[188,-1.6],[184,-1.2]],4),GOLD,{w:1})
export const ship=shipyard(spec)
const gun=id=>spec.batteries.find(b=>b.id===id)
export const enlarged=()=>fittings(spec,[gunPiece(ship,gun('lowerGuns'),'24-pounder of bronze · Bronzener 24-Pfünder'),['lion','figurehead','Figurehead · Galionsfigur',[-5,5],-1.8,leaping([0,0],1,GOLD,true),10.6,5],['knight','sternWindows','Knight of the stern gallery · Ritter der Heckgalerie',[-1,1],-.2,warrior([0,0],1,{fine:true}),4,7.4],['griffin','sternWindows','Lion beside the arms · Löwe neben dem Wappen',[-2,2],-.2,rampant([0,0],1,1,GOLD,true),4.8,8]])

