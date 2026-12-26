import {INK,line,area,many,box,ring,span,dots,ROPE} from '../../resolution/pen.js'
import {round,lineAt} from '../../resolution/plan.js'
import {balusters,DEEP,foliage,GOLD,rail as carved} from '../ornament.js'
import {sx,sz} from './plan.js'

/** Lions, warriors, galleries and stern of the Vasa. Colours after the painted model of the museum, places after section and photographs. */
export const RED='#b5322c',SKIN='#e6bfa0',BLUE='#2f5f9e',GREEN='#3f6b45',ARMOUR='#46505c',WHITE='#f1ead8'
/** Locks of a mane, open mouth and claws, only for figures shown large. */
const locks=(p,l)=>l.map(([x,z])=>[line(round([p(x-.3,z+.1),p(x-.05,z+.2),p(x+.15,z),p(x+.02,z-.2),p(x-.12,z-.1)],3),{w:.9,c:DEEP})])
const muzzle=(p,[x,z])=>[area(round([p(x-.45,z-.1),p(x+.1,z),p(x+.12,z-.3),p(x-.35,z-.38)],3),'#8f2520',{w:.6}),many([.3,.1,-.1].map(t=>[p(x-t,z-.06),p(x-t+.04,z-.18)]),{w:1,c:'#fff'}),dots([p(x+.1,z+.28)],{w:3,c:INK})]
const claws=(p,l)=>many(l.flatMap(([x,z])=>[-.18,0,.18].map(t=>[p(x-.25,z+t),p(x+.08,z+t*1.3-.05)])),{w:1.1,c:INK})
const move=([x,z],k,s)=>(a,b)=>[x+a*k*s,z+b*k]
/** A lion standing on its hind legs, as beside the arms on the stern. s is 1 when it looks forward, -1 aft. */
export const rampant=(o,k=1,s=1,f=GOLD,fine=false)=>{
  const p=move(o,k,s),shape=l=>round(l.map(q=>p(...q)),4)
  return [line(shape([[-1.1,.9],[-2.1,.9],[-2.4,2.2],[-1.7,3.2],[-2.2,4.2]]),{w:3.4*k,c:INK}),line(shape([[-1.1,.9],[-2.1,.9],[-2.4,2.2],[-1.7,3.2],[-2.2,4.2]]),{w:2.2*k,c:f}),
    area(shape([[-1.4,0],[-.2,0],[-.1,.5],[-.6,.8],[0,2],[.2,2.6],[1.4,1.9],[1.9,2.3],[1.5,2.8],[.6,3.4],[1.6,3.9],[2.2,4.4],[1.9,4.9],[1.1,4.6],[.3,4.5],[.5,5.2],[1,5.5],[.9,6],[.4,6.3],[.3,6.9],[-.5,7],[-1.2,6.3],[-1.4,5],[-1.2,3.6],[-1.6,2],[-1.7,.8],[-1.4,0]]),f,{w:.9}),
    many([[[-1.2,5.8],[-.6,5.3],[-1.1,4.6]],[[-.9,6.5],[-.2,5.9],[-.5,5]],[[-.3,6.8],[.1,6.3]],[[-1.2,4],[-.4,3.9],[-.7,3.2]],[[-1.4,1.8],[-.6,1.6]]].map(shape),{w:.6,c:DEEP}),dots([p(.45,6)],{w:1.8*k,c:INK}),fine?[locks(p,[[-.9,6.2],[-.5,6.5],[0,6.7],[-1.1,5.6],[-.6,5.9],[-.1,6.1],[-1.2,5],[-.7,5.3],[-.2,5.5],[-1.1,4.4],[-.6,4.7],[-.1,4.8],[-.9,3.9],[-.4,4.1]]),muzzle(p,[.9,5.75]),claws(p,[[1.9,2.3],[2.2,4.4],[-.1,.3]]),many([[2.6],[2.2],[1.8]].map(([z])=>[p(-1.2,z),p(-.7,z-.15),p(-.3,z+.1)]),{w:.8,c:DEEP}),crownBig(p(-.3,6.9),.34*k)]:'']
}
/** The figurehead: a lion in the leap, stretched out over the beakhead with the Vasa arms between its paws. */
export const leaping=(o,k=1,f=GOLD,fine=false)=>{
  const p=move(o,k,1),shape=l=>round(l.map(q=>p(...q)),4)
  return [line(shape([[-4.6,.4],[-5.6,.8],[-5.5,2.2],[-4.6,2.5],[-4.9,3.4]]),{w:3.4*k,c:INK}),line(shape([[-4.6,.4],[-5.6,.8],[-5.5,2.2],[-4.6,2.5],[-4.9,3.4]]),{w:2.2*k,c:f}),
    area(shape([[-5.6,-1.6],[-4.4,-1.5],[-3.2,-.6],[-2,-.7],[-.2,-.2],[1.2,.2],[2,-.4],[3.1,-.5],[3.2,0],[2.4,.5],[1.8,1.2],[2.7,1.1],[3.6,1],[3.8,1.5],[2.8,1.9],[2.2,2.3],[3.2,2.7],[3.3,3.2],[2.6,3.6],[2.4,4.2],[1.5,4.5],[.5,4.1],[-.2,3.2],[-1.6,2.3],[-3.4,1.9],[-4.8,1.3],[-5,.2],[-4.4,-.6],[-5.6,-1.1],[-5.6,-1.6]]),f,{w:1}),
    many([[[.3,3.6],[1,3],[.4,2.2]],[[.9,4],[1.7,3.4],[1.3,2.4]],[[1.7,4.2],[2.1,3.7]],[[-.4,2.6],[.3,1.8],[-.2,1]],[[-3.8,1.2],[-3.3,.2],[-3.9,-.6]],[[-1.4,1.6],[-1.3,.5]]].map(shape),{w:.7,c:DEEP}),dots([p(2.7,3.2)],{w:2.2*k,c:INK}),fine?[locks(p,[[2,4.2],[1.5,4.2],[1,4],[.5,3.7],[1.9,3.7],[1.4,3.6],[.9,3.4],[.3,3.2],[1.7,3.1],[1.2,3],[.7,2.8],[.1,2.6],[1.5,2.5],[1,2.3],[.5,2.1],[0,1.9],[1.3,1.8],[.8,1.6]]),muzzle(p,[3.1,3]),claws(p,[[3.8,1.5],[3.2,-.2],[-5.5,-1.3]]),many([-.5,-.9,-1.3,-1.7].map(x=>[p(x,2),p(x-.25,1.2),p(x-.1,.4)]),{w:.8,c:DEEP})]:'',
    // The sheaf of the Vasa dynasty on its shield.
    area(shape([[3.1,-.9],[4.7,-.8],[4.7,.8],[3.9,2.1],[3.1,1]]),BLUE,{w:.8}),sheaf(p(3.9,-.4),.32*k)]
}
/** The sheaf that gave the dynasty and the ship their name. */
export const sheaf=([x,z],k)=>[area([[x-.5*k,z],[x+.5*k,z],[x+.35*k,z+2*k],[x+1.5*k,z+4.6*k],[x-1.5*k,z+4.6*k],[x-.35*k,z+2*k]],GOLD,{w:.6}),many([-.9,-.45,0,.45,.9].map(a=>[[x+a*.3*k,z+2*k],[x+a*1.4*k,z+4.8*k]]),{w:.5,c:DEEP}),line([[x-.6*k,z+2*k],[x+.6*k,z+2*k]],{w:3*k,c:DEEP})]
/** A small carved man on a bracket, seen from ahead. */
export const warrior=([x,z],k,{robe=ARMOUR,cape=RED,hat='#46505c',legs='#5b4a3c',fine=false}={})=>{
  const p=(a,b)=>[x+a*k,z+b*k]
  return [many([[p(-.35,0),p(-.3,2.2)],[p(.35,0),p(.3,2.2)]],{w:4.4*k,c:INK}),many([[p(-.35,.1),p(-.3,2.2)],[p(.35,.1),p(.3,2.2)]],{w:3*k,c:legs}),area(round([p(-.9,2),p(.9,2),p(.7,3.4),p(1,4.6),p(.4,5.1),p(-.4,5.1),p(-1,4.6),p(-.7,3.4),p(-.9,2)],3),robe,{w:.8}),area(round([p(-1,4.7),p(0,4.1),p(1,4.7),p(.4,5.2),p(-.4,5.2),p(-1,4.7)],3),cape,{w:.6}),
    many([[p(-.8,2.6),p(.8,2.6)],[p(-.7,3.1),p(.7,3.1)]],{w:.5,c:'#dfe4e6'}),ring(...p(0,5.7),.55*k,{f:SKIN,w:.7}),area(round([p(-.7,5.9),p(-.5,6.6),p(.4,6.7),p(.8,6),p(0,6.1),p(-.7,5.9)],3),hat,{w:.6}),dots([p(-.2,5.65),p(.2,5.65)],{w:1.1*k,c:INK}),fine?[
    // Armour, sword, sheaf, beard and plume of the great knights.
    many([2.3,2.9,3.5].map(z=>round([p(-.85,z),p(0,z-.18),p(.85,z)],4)),{w:.8,c:'#aeb7bf'}),line([p(-.8,3.35),p(.8,3.35)],{w:4,c:'#7a4a24'}),box(...p(-.16,3.22),...p(.16,3.5),GOLD,{w:.6}),sheaf(p(0,3.9),.17*k),line([p(.95,3.6),p(1.12,.4)],{w:3.4,c:INK}),line([p(.95,3.6),p(1.12,.4)],{w:1.8,c:'#dfe4e6'}),line([p(.7,3.3),p(1.2,3.4)],{w:2.2,c:GOLD}),
    [-1,1].map(q=>[line(round([p(q*.95,4.5),p(q*1.2,3.6),p(q*.95,2.9)],4),{w:7,c:INK}),line(round([p(q*.95,4.5),p(q*1.2,3.6),p(q*.95,2.9)],4),{w:5.4,c:robe}),ring(...p(q*.95,2.8),.17*k,{f:SKIN,w:.7}),area(round([p(q*.12,0),p(q*.72,0),p(q*.62,.9),p(q*.14,.9)],2),'#3a2a1e',{w:.7})]),
    area(round([p(-.36,5.4),p(0,5.5),p(.36,5.4),p(.2,4.95),p(0,4.8),p(-.2,4.95)],3),'#7a5230',{w:.6}),line(round([p(-.3,5.5),p(0,5.58),p(.3,5.5)],3),{w:1.6,c:'#5b3a20'}),line([p(0,5.72),p(.05,5.58)],{w:.9,c:DEEP}),many([[p(-.32,5.85),p(-.1,5.87)],[p(.1,5.87),p(.32,5.85)]],{w:1.2,c:'#5b3a20'}),line(round([p(.3,6.5),p(.7,7),p(1.1,6.6),p(1,6.1)],4),{w:3,c:'#f1ead8'}),many([[p(-.6,6.15),p(.7,6.15)]],{w:1.6,c:GOLD})]:'']
}
const mask=([x,z],k,f)=>[area(round([[x-.9*k,z+1.6*k],[x-.8*k,z-.2*k],[x,z-1.3*k],[x+.8*k,z-.2*k],[x+.9*k,z+1.6*k],[x,z+2*k],[x-.9*k,z+1.6*k]],4),f,{w:.8}),dots([[x-.35*k,z+.7*k],[x+.35*k,z+.7*k]],{w:2*k,c:INK}),line([[x-.4*k,z-.3*k],[x+.4*k,z-.3*k]],{w:2*k,c:'#7a1f1a'})]
/** A turret of a gallery with its scaled roof. */
const turret=(x0,x1,z,wall,roof,scales=true)=>{
  const m=(x0+x1)/2,h=(x1-x0)/2,tip=z+wall+roof,shape=round([[x0-.3,z+wall],[x0+h*.3,z+wall+roof*.32],[m-h*.24,z+wall+roof*.7],[m-.15,tip],[m+.15,tip],[m+h*.24,z+wall+roof*.7],[x1-h*.3,z+wall+roof*.32],[x1+.3,z+wall]],4)
  return [box(x0,z,x1,z+wall,RED,{w:.8}),areaWindows(x0,x1,z,wall),carved([[x0-.4,z+wall],[x1+.4,z+wall]],2.2),area(shape,'#c8553d',{w:.9}),scales?many(span(0,4,1).map(i=>{const v=z+wall+roof*(.08+i*.13),w=h*(1-i*.17)*.86;return span(-w,w,.3).map((a,k)=>[m+a,v+(k%2?.28:0)])}),{w:.6,c:'#f0d489'}):'',[-1,0,1].map(s=>line(round([[m+s*h*.95,z+wall+.1],[m+s*h*.55,z+wall+roof*.36],[m+s*h*.16,z+wall+roof*.74]],4),{w:1.7,c:GOLD})),ring(m,tip+.45,.5,{f:GOLD,w:.7}),line([[m,tip+.9],[m,tip+1.7]],{w:1.6,c:GOLD})]
}
const areaWindows=(x0,x1,z,wall)=>{const n=Math.max(1,Math.round((x1-x0)/2)),w=(x1-x0)/n;return span(0,n-1,1).map(i=>[box(x0+w*i+.35,z+wall*.28,x0+w*(i+1)-.35,z+wall*.86,'#33444c',{w:.6}),many([[[x0+w*(i+.5),z+wall*.28],[x0+w*(i+.5),z+wall*.86]],[[x0+w*i+.35,z+wall*.57],[x0+w*(i+1)-.35,z+wall*.57]]],{w:.5,c:'#e6cfa3'}),line([[x0+w*i,z],[x0+w*i,z+wall]],{w:1.8,c:GOLD})])}
const quad=(line0,line1,a,b)=>[[a,line1(a)],[b,line1(b)],[b,line0(b)],[a,line0(a)]]
/** One storey of a quarter gallery: brackets with figures, a red band, balusters and the roof with lying figures. */
function storey(floor,a,b,{deep,rail,roof,robes}){
  const at=(by)=>x=>floor(x)+by,edge=x=>floor(x)-deep*(1-.12*Math.min(1,Math.max(0,(x-a)/(b-a)))),count=Math.round((b-a)/2.3)
  return [area([[a,at(0)(a)],[b,at(0)(b)],[b-.5,edge(b)],[a+1.4,edge(a)]],RED,{w:.9}),many([[[a+1,at(-deep*.5)(a)],[b-.2,at(-deep*.5)(b)]]],{w:2,c:'#e2c065'}),
    span(0,count-1,1).map(i=>{const x=a+1.2+(b-a-2)*i/(count-1);return warrior([x,edge(x)+.15],(deep-.3)/6.8,{robe:robes[i%robes.length],cape:i%2?RED:GOLD,hat:i%3?'#8c5a2b':'#46505c',legs:BLUE})}),
    area(quad(at(0),at(rail),a+.2,b-.2),GREEN,{w:.6}),balusters(quad(at(.1),at(rail),a+.2,b-.2),Math.round((b-a)*1.5),'#f1ead8','#3f4b3c'),
    area([[a+.4,at(rail)(a)],[b-.4,at(rail)(b)],[b-1.6,at(rail+roof)(b)],[a+.4,at(rail+roof)(a)]],'#c8553d',{w:.8}),
    // Figures lying on the roof, half man and half fish.
    span(a+1.4,b-3.4,2.5).map((x,i)=>{const z=at(rail+.3)(x),q=(u,v)=>[x+u,z+v*roof/2.2];return [area(round([q(0,0),q(.7,.1),q(1.5,.9),q(2.1,1.7),q(1.6,2.1),q(1,1.8),q(.3,.8),q(0,0)],3),i%2?SKIN:WHITE,{w:.7}),ring(...q(2.1,2.2),.36,{f:SKIN,w:.6}),line(round([q(.1,.1),q(-.5,.4),q(-.5,1)],3),{w:1.6,c:i%2?GREEN:BLUE})]}),
    carved([[a-.3,at(0)(a)],[b+.3,at(0)(b)]],2.8),carved([[a,at(rail)(a)],[b,at(rail)(b)]],2),carved([[a+1.2,edge(a)-.05],[b-.4,edge(b)-.05]],2.2)]
}
export const lowFloor=x=>29.8-.075*(x+2),highFloor=x=>38.7-.105*(x+6)
export function gallery(){
  return [storey(lowFloor,-4.4,26.5,{deep:5.2,rail:2.2,roof:2.6,robes:[ARMOUR,BLUE,'#5a4a66']}),turret(21.8,26.2,lowFloor(24)+.1,2.4,5.2),
    storey(highFloor,-8.6,15.5,{deep:3.2,rail:1.8,roof:2.2,robes:[GREEN,RED,GOLD,'#7a5a86']}),turret(-4.6,2.6,lowFloor(-1)+.1,2.7,7.4),turret(-9,-2.8,highFloor(-6)+.1,2.6,6.6)]
}
/** Coat of arms: quartered with three crowns and lion, the sheaf in the middle. */
const arms=([x,z],k)=>{
  const p=(a,b)=>[x+a*k,z+b*k],crown=([a,b])=>area([p(a-.35,b),p(a-.45,b+.5),p(a-.15,b+.3),p(a,b+.6),p(a+.15,b+.3),p(a+.45,b+.5),p(a+.35,b)],GOLD,{w:.4})
  return [area(round([p(-1.7,1.9),p(-1.8,-.4),p(0,-2.2),p(1.8,-.4),p(1.7,1.9),p(0,2.2),p(-1.7,1.9)],3),BLUE,{w:1.2}),many([[p(0,2.1),p(0,-2.1)],[p(-1.8,0),p(1.8,0)]],{w:1.8*k,c:GOLD}),[[-1.1,1.25],[-.55,.4],[-1.3,.4],[1.1,-.8],[.55,-1.3],[1.2,-1.4]].map(crown),rampant(p(.8,.35),.24*k,1),rampant(p(-.8,-1.5),.2*k,1),area(round([p(-.6,.7),p(-.6,-.3),p(0,-.9),p(.6,-.3),p(.6,.7)],3),RED,{w:.6}),sheaf(p(0,-.6),.24*k),crownBig(p(0,2.3),k)]
}
const crownBig=([x,z],k)=>[area([[x-1.1*k,z],[x-1.5*k,z+1.3*k],[x-.7*k,z+.8*k],[x,z+1.7*k],[x+.7*k,z+.8*k],[x+1.5*k,z+1.3*k],[x+1.1*k,z]],GOLD,{w:.7}),line([[x-1.1*k,z+.2*k],[x+1.1*k,z+.2*k]],{w:2*k,c:RED}),dots([[x-1.5*k,z+1.4*k],[x,z+1.8*k],[x+1.5*k,z+1.4*k]],{w:3*k,c:GOLD})]
/** The stern from behind. h gives the half width of the stern at a height. */
export function sternFace(){
  const both=f=>[f(1),f(-1)],h=z=>lineAt([[23.5,10.6],[27,11.6],[30.6,12.6],[32.6,12.2],[40,11.4],[44.3,11.9],[44.8,9.6],[48,9],[57,7.7],[60,7.1],[66,6.2]],z),field=(a,b,f)=>area([[-h(a),a],[h(a),a],[h(b),b],[-h(b),b]],f,{w:1}),bow=(z,by=.7,w=3)=>carved(span(-1,1,.2).map(t=>[t*(h(z)+.4),z+by*(1-t*t)]),w)
  const out=[field(23.5,31,RED),field(31,44.3,'#9c2a25'),field(44.3,57,RED),field(57,60,'#8f2520')]
  // Ports of the gunroom with their lions, and round ornaments on the planks.
  out.push(both(s=>[box(s*4.2,18.4,s*7.2,21.4,'#1d1713',{w:1}),box(s*4.1,21.5,s*7.3,24.4,RED,{w:.9}),mask([s*5.7,22.9],.72,GOLD),ring(s*7.4,14.6,.9,{f:GOLD}),ring(s*7.4,14.6,.45,{f:'#1d1713'})]))
  // Lower counter: figures on brackets, oval holes, figures again.
  out.push(span(-5,5,1).map(i=>warrior([i*2.05,24],.5,{robe:i%2?GREEN:BLUE,cape:GOLD,legs:'#33507c'})),bow(27.4,.5,2.4),[-3,-1,1,3].map(i=>[`<ellipse cx="${i*24.5}" cy="${-292}" rx="8" ry="5.4" fill="#1d1713" stroke="${GOLD}" stroke-width="1.6"/>`]),span(-4,4,1).map(i=>warrior([i*2.45,27.9],.42,{robe:i%2?RED:'#7a5a86',cape:GREEN,hat:GOLD})),bow(30.9,.6,3.2))
  // Stern gallery: six knights, doors between them, in the middle the sheaf held by two cherubs.
  out.push(both(s=>[4.6,8.4].map(y=>[box(s*(y-.9),32,s*(y+.9),38.6,'#1d1713',{w:.8}),many([.33,.66].flatMap(t=>[[[s*(y-.9),32+6.6*t],[s*(y+.9),32+6.6*t]]]).concat([[[s*y,32],[s*y,38.6]]]),{w:.6,c:'#6d7a80'})])),
    both(s=>[2.95,6.5,10.3].map((y,i)=>warrior([s*y,31.8],1.12,{cape:i%2?'#c8553d':RED,fine:true}))),box(-2.1,31.9,2.1,39.2,'#a8452f',{w:.8}),area(round([[-1.05,33],[-1.2,35.6],[0,37],[1.2,35.6],[1.05,33],[0,32.1],[-1.05,33]],4),GOLD,{w:.9}),sheaf([0,32.6],.86),crownBig([0,37.1],.7),both(s=>[ring(s*1.55,36.5,.42,{f:SKIN,w:.6}),area(round([[s*1.2,32.6],[s*1.3,34.4],[s*1.1,35.8],[s*1.9,36],[s*1.95,34.2],[s*1.75,32.6]],3),SKIN,{w:.7}),line([[s*1.3,35.4],[s*.8,36.4]],{w:2.4,c:SKIN})]))
  out.push(bow(40,.6,3.2),field(40.4,44,'#a52c26'),span(-3,3,1).map(i=>warrior([i*3.3,40.5],.5,{robe:[GREEN,GOLD,'#7a5a86'][Math.abs(i)%3],hat:RED})),bow(44.2,.6,3.2))
  out.push(span(-2,2,1).map(i=>mask([i*3.5,46],1,[SKIN,GOLD,'#d98f6a'][Math.abs(i)%3])),span(-2.5,2.5,1).map(i=>box(i*3.5-.35,44.7,i*3.5+.35,47.8,GOLD,{w:.6})),bow(48,.4,2.8))
  // The arms of Sweden between two crowned lions, a baldachin above.
  out.push(rampant([-4.4,48.7],1.08,1,GOLD,true),rampant([4.4,48.7],1.08,-1,GOLD,true),arms([0,51.8],1.28),both(s=>foliage([[s*.6,49],[s*3,48.8],[s*6,49.2]],.7)),both(s=>line(round([[s*.4,56.6],[s*3,56.9],[s*6.4,55.6],[s*7,53]],5),{w:3,c:'#7a1f1a'})))
  out.push(bow(57.1,.3,2.6),balusters([[-6.8,59.6],[6.8,59.6],[7,57.5],[-7,57.5]],19,WHITE,'#8f2520'),span(-3,3,1).map(i=>ring(i*2,59,.36,{f:SKIN,w:.6})),carved([[-7,59.8],[7,59.8]],2.4))
  // On top the young king between two griffins.
  out.push(area(round([[-6.2,60],[-5.8,63],[-3.4,65.6],[0,66.5],[3.4,65.6],[5.8,63],[6.2,60]],5),RED,{w:1}),both(s=>[area(round([[s*1.3,60.5],[s*3,60.4],[s*5.2,60.6],[s*5,61.8],[s*3.4,62.4],[s*2.6,63.9],[s*1.5,64.2],[s*1.2,63.2],[s*1.9,62.2],[s*1.3,60.5]],4),GOLD,{w:.8}),area(round([[s*2.6,62.6],[s*4.6,64.2],[s*5,62.6],[s*3.6,61.8]],4),'#e2c065',{w:.7}),many([[[s*3,62.4],[s*4.4,63.7]],[[s*3.4,62.2],[s*4.7,63.1]]],{w:.5,c:DEEP})]),both(s=>[area([[s*1.25,64],[s*.7,63.6],[s*.95,63.3],[s*1.35,63.4]],'#e9bd2f',{w:.7}),dots([[s*1.5,63.8]],{w:2,c:INK}),area([[s*1.9,64.1],[s*2,64.8],[s*2.35,64.1]],GOLD,{w:.7}),many([[[s*1.9,61.2],[s*1.2,61.5]],[[s*2.2,61.7],[s*1.5,62.2]],[[s*3.6,60.5],[s*3.4,61.3]]],{w:1.4,c:DEEP})]),warrior([0,60.3],.66,{robe:RED,cape:GOLD,hat:GOLD}),both(s=>line([[s*.4,63.5],[s*1.5,64.7]],{w:2.2,c:SKIN})),crownBig([0,64.7],.35),
    carved(round([[-6.4,60],[-6,63.2],[-3.5,66],[0,66.9],[3.5,66],[6,63.2],[6.4,60]],5),3))
  // Tall herms at the corners, Hercules below.
  out.push(both(s=>[[45,1.15,SKIN,RED],[53,.82,'#d98f6a',GREEN],[58.8,.86,SKIN,'#7a5a86'],[64.4,.4,SKIN,GOLD]].map(([z,k,robe,cape])=>warrior([s*(h(z+2)+.5),z],k,{robe,cape,hat:'#6b4a2b',legs:GOLD}))),both(s=>ring(s*(h(66)+.6),67.8,.7,{f:GREEN,w:.7})))
  return out
}
export const lanterns=()=>[[sx(4),sz(98),1.9]]
/** The three-tongued naval flag, blue with the yellow cross. */
export function swedish([x,z],l,{staff=true,lean=.14}={}){
  const h=l*.5,p=(a,b)=>[x-1-l*a+l*.02*b,z-l*lean*a-h*b]
  return [area([p(0,0),p(1,0),p(.74,.36),p(.96,.5),p(.74,.64),p(1,1),p(0,1)],'#23518c',{w:.9}),many([[p(.3,0),p(.3,1)],[p(0,.5),p(.95,.5)]],{w:h*1.7,c:'#e9bd2f'}),many([.5,.7].map(a=>[p(a,0),p(a+.02,1)]),{w:.4,c:'#16345c'}),staff?line([[x-.6,z+1.4],[x+1,z-h-l*.36]],{w:4,c:DEEP}):line([[x-.4,z+.6],[x-.4,z-h-.6]],{w:1.4,c:ROPE})]
}
export {GOLD,DEEP}
