import {hole,shell,span} from '../shell.js'
import {bodywork,table} from '../bodywork.js'
import {black,chrome,dark,glass,lamp,red,rolling,seat,steering,wheel} from '../parts.js'

// Citroën 2CV Type A of the early 1950s with the ribbed bonnet. Shaped after its measurements and photographs from the front, rear and side.
const paint=['#7d8486','lacquer'],cloth=['#4c5052','cloth'],plaid=['#56657a','cloth'],alloy=['#aeb2b1','metal']
/** The outline of the body from the side, from the rear plate over the roof to the foot of the windscreen: t, x, y */
const outline=[[-1.75,-1.72,.47],[-1.6,-1.635,.76],[-1.4,-1.5,1.02],[-1.1,-1.22,1.32],[-.7,-.78,1.53],[-.3,-.32,1.592],[.1,.08,1.576],[.3,.29,1.545],[.42,.42,1.472],[.62,.6,1.07]]
const lift=(down,wide)=>outline.map(([t,x,y],i)=>[x-(i<4?-.3*down*(1-i/4):0),y-down*Math.min(1,.45+i*.14),wide[i],t])
const hull=[
  [[-1.7,.43,.5,-1.75],[-1.58,.43,.56,-1.6],[-1.38,.43,.6,-1.4],[-1.1,.42,.62],[-.7,.41,.63],[-.3,.41,.635],[.1,.41,.635],[.4,.41,.63],[.58,.41,.62,.62]],
  [[-1.7,.445,.51,-1.75],[-1.58,.56,.58,-1.6],[-1.39,.66,.62,-1.4],[-1.11,.7,.65],[-.7,.7,.66],[-.3,.7,.662],[.1,.7,.66],[.4,.7,.65],[.58,.7,.635,.62]],
  [[-1.705,.455,.515,-1.75],[-1.6,.65,.585,-1.6],[-1.42,.85,.615,-1.4],[-1.14,.98,.64],[-.7,1.02,.652],[-.3,1.02,.655],[.1,1.02,.652],[.4,1.01,.64],[.585,.98,.625,.62]],
  lift(.13,[.505,.56,.585,.605,.615,.618,.615,.61,.605,.6]),
  lift(.045,[.49,.53,.55,.565,.572,.575,.572,.568,.566,.57]),
  lift(.008,[.42,.45,.465,.475,.48,.48,.48,.478,.476,.48]),
  outline.map(([t,x,y])=>[x,y,0,t])
]
const bonnet=table(`
  .57,.5,.61 .8,.5,.55 1.05,.5,.46 1.3,.5,.37 1.5,.5,.285 1.68,.5,.215
  .57,.78,.615 .8,.78,.56 1.05,.765,.475 1.3,.735,.375 1.48,.7,.295 1.63,.67,.235
  .57,.95,.585 .8,.935,.535 1.05,.905,.455 1.3,.86,.36 1.46,.815,.29 1.58,.775,.245
  .57,1.035,.42 .8,1.015,.385 1.05,.98,.325 1.3,.925,.25 1.45,.875,.2 1.55,.825,.165
  .57,1.065,0 .8,1.05,0 1.05,1.015,0 1.3,.96,0 1.44,.91,0 1.535,.86,0`,[],[]).map(l=>l.map((p,i)=>[...p,[.57,.8,1.05,1.3,1.48,1.63][i]]))
/** Lines of a wing from [x, y] of its lip and its crown. wide: how far out it stands along its length, within: how far in it runs. */
const wings=(lip,crown,wide,within)=>[
  lip.map(([x,y],i)=>[x,y,wide[i]]),lip.map(([x,y],i)=>[(x+crown[i][0])/2,(y+crown[i][1])/2,wide[i]+.022]),
  crown.map(([x,y],i)=>[x+(lip[i][0]-x)*.17,y+(lip[i][1]-y)*.17,wide[i]-.03]),crown.map(([x,y],i)=>[x,y,wide[i]-.13]),crown.map(([x,y],i)=>[x+(lip[i][0]-x)*.3,y-.06,within[i]])
]

export function build(){
  const top=6,arc=v=>()=>v
  const wall=y=>t=>s.find(t,y,1,1,4),windows=[hole([-.93,-.335],[wall(1.07),arc(3.75)],.12,.3),hole([-.235,.43],[wall(1.07),arc(3.75)],.07,.25)]
  const screen=hole([.44,.602],[arc(3.45),arc(top)],.012,.1),rear=hole([-1.4,-1.17],[arc(4.75),arc(top)],.05,.35)
  const s=shell(hull)
  const {kit,draw,both,fit,seam,wing}=bodywork({paint,body:{lines:hull,below:3,ends:[-1.7,.55],cols:span(.38,.62,14),holes:[...windows,screen,rear]}}),{at,box,bar,pad,ball,tube,turned,ring:hoop}=kit
  for(const h of windows){draw.pane(s,h,glass);draw.frame(s,h,.008,paint,{off:.002});draw.frame(s,h,.004,chrome,{off:.007})}
  for(const h of [screen,rear]){draw.pane(s,h,glass);const n=span(h.a,h.b,14);for(const line of [n.map(t=>[t,h.low(t)]),span(h.low(h.a),top,16).map(v=>[h.a,v]),span(h.low(h.b),top,16).map(v=>[h.b,v])])draw.trim(s,line,.01,h===screen?paint:black,{n:6,off:.002})}
  // The roof of cloth, rolled to the edge of the body, with the bows under it
  draw.skin(s,{cols:span(-1.15,.4,60),from:arc(4.9),off:.008,look:cloth,dense:8});draw.trim(s,span(-1.15,.4,50).map(t=>[t,4.9]),.011,cloth,{n:8,off:.004});for(const t of [-1.15,.4])draw.trim(s,span(4.9,6,12).map(v=>[t,v]),.012,t<0?cloth:paint,{n:8,off:.004});for(const t of [-.75,-.3,.12])draw.trim(s,span(4.9,6,12).map(v=>[t,v]),.006,cloth,{n:6,off:.008})
  // The bonnet with its ribs and its side louvres
  const b=shell(bonnet);draw.skin(b,{cols:span(.57,1.63,36),look:paint,dense:8})
  for(let i=0;i<9;i++)draw.trim(b,span(.62+i*.012,1.6,26).map(t=>[t,3.94-i*.2]),k=>.0075*Math.min(1,k*6,(1-k)*9+.25),paint,{n:6,flat:.8});draw.trim(b,span(.59,1.6,26).map(t=>[t,1.95]),.004,black,{n:4});for(let i=0;i<9;i++)draw.trim(b,span(1.15,1.82,8).map(v=>[.68+i*.037,v]),.007,paint,{n:6,flat:.8})
  draw.trim(b,span(0,4,24).map(v=>[.585,v]),.006,black,{n:5})
  // Grille: a frame that narrows to the foot, slats of aluminium and the double chevron
  const face=(y,z)=>[1.7-(y-.45)*.42-.35*z*z,y,z],half=y=>.155+(y-.45)*.215,peak=.03
  const edge=[[.44,0],[.44,.15],[.5,half(.5)],[.65,half(.65)],[.79,half(.79)],[.815,.2],[.845,0]]
  draw.grid(span(.44,.84,8).map(y=>span(-1,1,10).map(k=>{const p=face(y,k*half(y));return [p[0]-.045,p[1],p[2]]})),dark)
  both(z=>{tube(edge.map(([y,q])=>face(y,q*z)),.013,paint,{n:10,steps:5});draw.grid(span(.44,.8,8).map(y=>[0,1].map(k=>{const p=face(y,half(y)*z);return [p[0]-.06*k,p[1],p[2]*(1+.02*k)]})),paint)})
  for(let i=0;i<15;i++){const y=.465+i*.0235,w=half(y);tube(span(-1,1,8).map(k=>{const p=face(y+peak*.6*(1-Math.abs(k))*i/14,k*w*.97);return [p[0]-.012,p[1],p[2]]}),[...Array(9)].map(()=>[.0035,.0085]),alloy,{n:6,steps:2})}
  for(const y of [.6,.68])both(z=>bar([face(y,0)[0]+.012,y+.045,0],[face(y,.1)[0]+.012,y-.035,.095*z],.0095,alloy,.0095,8))
  ball([face(.5,0)[0],.5,0],[.02,.024,.024],black)
  // Wings: round and wide in front, those at the rear cover half of the wheels
  const ahead=wing(wings([[.6,.27],[.72,.44],[.86,.6],[1.02,.7],[1.2,.735],[1.38,.7],[1.53,.6],[1.62,.47],[1.655,.38]],[[.5,.28],[.62,.52],[.78,.71],[.98,.84],[1.2,.882],[1.43,.83],[1.62,.69],[1.725,.51],[1.735,.37]],[.665,.685,.705,.717,.72,.71,.68,.63,.58],[.6,.56,.52,.46,.38,.31,.26,.22,.21]))
  const behind=wing(wings([[-1.7,.43],[-1.62,.44],[-1.5,.45],[-1.35,.455],[-1.2,.455],[-1.08,.45],[-.99,.44],[-.94,.42],[-.92,.4]],[[-1.74,.45],[-1.7,.6],[-1.58,.77],[-1.4,.88],[-1.22,.905],[-1.07,.86],[-.97,.74],[-.91,.58],[-.885,.41]],[.6,.645,.675,.69,.693,.688,.68,.67,.66],[.5,.53,.56,.58,.58,.6,.6,.6,.6]))
  for(const w of [ahead,behind])draw.trim(w,span(0,8,40).map(t=>[t,3.75]),.004,black,{n:5})
  both(z=>{
    // The lamps sit on a bar across the bonnet
    lamp(kit,[1.6,.905,.37*z],.078,{yaw:.04*z,bowl:paint,deep:.05});bar([1.5,.83,.22*z],[1.51,.86,.37*z],.012,paint);bar([1.52,.83,.37*z],[1.53,.7,.37*z],.012,paint);ball([1.575,.99,.37*z],[.03,.01,.008],paint)
    pad([.56,.26,.65*z],[.012,.2,.16],black,[0,0,-.3],.004)
    // Bumpers of flat blades with upright horns
    tube([[1.86,.36,.23*z],[1.84,.355,.4*z],[1.76,.35,.55*z],[1.66,.35,.61*z]],[[.02,.018],[.026,.016],[.026,.012],[.01,.006]],paint,{n:10});pad([1.87,.42,.235*z],[.045,.2,.05],paint,[0,0,-.05],.016)
    bar([1.5,.38,.235*z],[1.85,.38,.235*z],.014,black);tube([[-1.79,.45,0],[-1.79,.45,.3*z],[-1.76,.45,.6*z]],[[.012,.022],[.012,.022],[.012,.018]],paint,{n:8})
    for(const [y,q] of [[.53,.45]])at([-1.725,y,q*z],[0,0,-.3],()=>{pad([0,0,0],[.045,.05,.1],red,[],.014);pad([.012,0,0],[.04,.062,.115],chrome,[],.014)})
    const q=s.at(-1.07,s.find(-1.07,1.2,1,0,5));ball([q[0],q[1],q[2]*z],[.045,.019,.026],red);ball([q[0],q[1]+.012,q[2]*z],[.046,.014,.023],chrome)
    ball([-1.45,.86,.575*z],[.02,.012,.012],black)
    for(const x of [-.86,-.16])fit(x,.985,()=>{tube([[-.02,.018,0],[.05,.022,0]],.0075,chrome,{n:8});ball([-.02,.008,0],[.017,.016,.017],chrome)},{lo:1})
    // Hammock seats: tubes with cloth between them
    for(const [x,q,w] of [[-.12,.29,.5]]){seat(kit,[x,.6,q*z],w,plaid,{back:.46,lean:.24,pleats:4,deep:.44,thick:.07});for(const e of [-.25,.25])tube([[x+.22,.58,(q+e)*z],[x-.2,.6,(q+e)*z],[x-.33,1.08,(q+e)*z]],.012,paint,{n:8})}
    tube([[.6,1.085,(z>0?.3:-.1)],[.585,1.15,(z>0?.22:-.18)],[.55,1.21,(z>0?.12:-.28)]],.0035,black,{n:6})
    bar([.56,1.06,.6*z],[.57,1.1,.7*z],.006,paint);ball([.57,1.12,.735*z],[.02,.045,.055],paint)
  })
  seat(kit,[-.92,.6,0],1.1,plaid,{back:.46,lean:.26,pleats:6,deep:.42,thick:.07});tube([[-.72,.58,-.55],[-.72,.58,.55]],.012,paint,{n:8})
  // Joints: four doors, the front pair hung at the rear, the lid, the strips along the waist and the sill
  const door=(t,from,to)=>draw.trim(s,span(from,to,24).map(v=>[t,v]),.0035,black,{n:4});door(-.285,.15,4.4);seam([[-.93,1.1],[-.95,.9],[-.93,.6],[-.88,.45]],.0035,black,{smooth:true});draw.trim(s,[...span(-1.0,.5,50)].map((t,i)=>[t,4.42]),.0035,black,{n:4});draw.trim(s,span(.1,3.6,20).map(v=>[.555,v]),.0035,black,{n:4})
  for(const [a,b] of [[-.92,-.32],[-.25,.53]])seam([[a,1.035],[b,1.035]],.0045,paint,{n:6,off:.003});seam([[-.93,.425],[.56,.425]],.015,alloy,{n:8,off:.004,flat:.6})
  draw.trim(s,span(-1.74,-1.42,20).map(t=>[t,5.05]),.0035,black,{n:4});for(const v of [5.75,6])draw.trim(s,span(-1.68,-1.43,14).map(t=>[t,v]),.006,paint,{n:6});tube([[-1.665,.7,-.03],[-1.7,.7,0],[-1.665,.7,.03]],.007,chrome,{n:8});pad([-1.745,.56,0],[.008,.09,.42],black,[0,0,-.3],.004)
  // Inside and below
  box([-.35,.42,0],[1.75,.03,1.2],['#3a3d3e','rubber']);tube([[.52,.98,-.56],[.5,.98,.56]],.02,paint,{n:8});pad([.5,1.0,-.42],[.06,.07,.12],black,[],.012);steering(kit,[.2,.98,-.29],.2,{look:['#26282a','paint'],arms:1,lean:.75,column:.32,metal:paint});bar([.55,.93,-.12],[.32,.94,-.12],.008,chrome);ball([.31,.94,-.12],.018,black)
  box([-.35,.38,0],[1.7,.05,1.1],dark);box([1.1,.42,0],[.95,.08,.4],dark);box([1.2,.5,0],[.6,.2,.38],dark);can(kit)
  for(const x of [-1.2,1.2])both(z=>{bar([x,.325,.5*z],[x*.55,.36,.42*z],.03,dark);bar([x,.325,.3*z],[x,.325,.6*z],.03,dark)})
  const w=wheel({r:.325,wide:.128,rim:.212,style:'disc',colour:['#d8d2bd','lacquer'],cap:['#d8d2bd','lacquer'],capR:.062,n:0,draw:({kit,h})=>{for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.5;kit.ball([Math.cos(a)*.088,Math.sin(a)*.088,h*.34],.009,chrome,{n:8})}}})
  return rolling(kit.made(),[[-1.2,.325,.595,w],[-1.2,.325,-.595,w],[1.2,.325,.61,w],[1.2,.325,-.61,w]])
}
/** The flat twin cylinders behind the front wheels' axle */
const can=kit=>{for(const z of [1,-1])for(let i=0;i<8;i++)kit.box([1.36,.47,(.1+i*.018)*z],[.12,.12,.006],['#8d9092','metal'])}
