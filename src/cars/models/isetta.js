import {shell} from '../shell.js'
import {bodywork,hole,rings,span,table} from '../bodywork.js'
import {amber,black,bumper,can,chrome,dark,lamp,plate,red,rolling,seat,steering,wheel} from '../parts.js'

// BMW Isetta 300 in the export form of 1956 with sliding side windows. Shaped after its measurements and photographs from the front, side and rear.
const blue=['#2f63a0','lacquer'],white=['#e3e8ea','lacquer'],cloth=['#6b7f92','cloth'],canvas=['#26292d','cloth'],rubber=['#1b1c1d','rubber'],silver=['#c4c9cb','metal']
const lines=table(`
  -1.02,.36,0 -1.0,.36,.3 -.91,.355,.42 -.62,.33,.5 -.25,.25,.56 .3,.215,.6 .6,.225,.635 .85,.25,.595 1.0,.275,.46 1.075,.28,.25 1.09,.28,0
  -1.095,.45,0 -1.08,.45,.32 -.99,.45,.455 -.65,.44,.55 -.25,.41,.605 .3,.39,.65 .6,.4,.682 .85,.42,.65 1.02,.425,.5 1.105,.425,.27 1.12,.425,0
  -1.085,.57,0 -1.07,.57,.32 -.98,.57,.45 -.65,.575,.56 -.25,.57,.62 .3,.565,.655 .6,.57,.672 .83,.575,.625 1.0,.57,.48 1.085,.57,.27 1.1,.57,0
  -1.02,.675,0 -1.005,.675,.3 -.92,.675,.425 -.6,.685,.53 -.22,.7,.585 .3,.71,.61 .57,.715,.6 .77,.715,.545 .925,.71,.435 1.02,.71,.25 1.04,.71,0
  -.94,.76,0 -.925,.76,.275 -.845,.765,.39 -.55,.775,.485 -.2,.79,.54 .3,.8,.56 .54,.805,.54 .71,.805,.485 .85,.81,.385 .95,.81,.22 .97,.81,0
  -.86,.8,0,-1.45 -.5,.805,0 -.2,.81,0 .3,.82,0 .5,.825,0 .7,.835,0 .92,.845,0,1.5`,[-1.45,-1.14,-.98],[.85,1.05,1.22,1.5])
const cabin=rings(`
  -.92,.765,0 -.905,.765,.265 -.82,.77,.385 -.52,.77,.485 0,.785,.548 .5,.79,.53 .73,.795,.43 .955,.8,0
  -.845,.86,0 -.83,.86,.258 -.745,.86,.378 -.475,.865,.468 0,.87,.527 .465,.875,.507 .685,.875,.4 .895,.885,0
  -.73,1.0,0 -.715,1.0,.243 -.635,1.0,.355 -.395,1.005,.44 0,1.01,.495 .4,1.01,.473 .6,1.01,.367 .79,1.02,0
  -.595,1.14,0 -.58,1.14,.22 -.505,1.14,.322 -.3,1.15,.395 0,1.16,.445 .315,1.16,.42 .49,1.16,.325 .655,1.168,0
  -.44,1.25,0 -.427,1.25,.18 -.365,1.252,.262 -.215,1.265,.32 0,1.277,.352 .21,1.272,.335 .355,1.267,.25 .495,1.27,0
  -.3,1.308,0,0 -.22,1.32,0,1.2 -.1,1.332,0,2 .02,1.337,0,3 .16,1.332,0,4 .3,1.318,0,5`)

export function build(){
  // The paint changes along a line that falls to the tail and runs down the middle of the door
  const s0=shell(lines),soft=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
  const line=t=>{const y=t<1.05?.605+.125*soft(-1.1,.75,t):.73-.42*soft(1.27,1.43,t);return s0.find(t,y,1,0,4.6)}
  const body={lines,below:4,arches:[{x:.75,y:.245,r:.3,high:.255,lip:.012,look:blue}],cols:[...span(-.98,-1.14,8),...span(1.05,1.5,26)],open:{from:-.72,to:.72,z:t=>t<-.4?.38:t>.5?.42:.49,lo:4.6},layers:[{look:blue,to:line},{look:white,from:line}]}
  const {kit,draw,s,c,both,seam,fit}=bodywork({paint:white,deepWell:.2,body,
    cabin:{lines:cabin,panes:{side:[hole([1.72,3.93],[.6,3.45],.3,.75),{trim:rubber,r:.007}],screen:[hole([4.13,5],[.9,3.55],.17,.5,{ends:'a'}),{middle:'b',trim:rubber,r:.011}],hatch:[hole([0,1.22],[.85,3.4],.3,.65,{ends:'b'}),{middle:'a',trim:rubber,r:.011}]}}
  }),{at,box,bar,pad,ball,tube,turned,ring:hoop}=kit
  draw.trim(s,span(-1.45,1.5,110).map(t=>[t,line(t)]),.0045,chrome,{n:6,off:.001})
  // Folding roof of cloth
  draw.skin(c,{cols:span(1.2,4.45,34),from:()=>4.35,to:()=>5,look:canvas,off:.008,dense:8});draw.trim(c,span(1.2,4.45,34).map(t=>[t,4.35]),.008,canvas,{n:6,off:.004});for(const t of [1.2,4.45])draw.trim(c,span(4.35,5,8).map(v=>[t,v]),.009,canvas,{n:6,off:.005})
  // The whole front is the door: its joint, hinges on one side, handle on the other
  const E=1.045;draw.trim(s,span(.45,4.3,34).map(v=>[E-.11*Math.max(0,(v-2.6)/1.7)**1.4,v]),.0038,black,{n:4});draw.trim(s,span(E,1.5,22).map(t=>[t,.45]),.0038,black,{n:4});draw.trim(c,span(.4,3.75,26).map(v=>[4.055,v]),.0035,black,{n:4});draw.trim(c,span(4.055,5,24).map(t=>[t,3.75+.12*Math.min(1,(t-4.055)*8)]),.0035,black,{n:4})
  at([.885,.79,.44],[0,-.7,.3],()=>{ball([0,0,0],[.02,.02,.016],chrome);tube([[0,0,0],[.035,0,-.01],[.05,-.005,-.06],[.045,-.012,-.12]],[[.011,.011],[.012,.01],[.011,.009],[.006,.006]],chrome,{n:10})})
  for(const [x,y] of [[1.0,.52],[.905,.77]])at([x,y,-.475],[0,.75,.2],()=>can(kit,[0,0,0],.017,.075,chrome))
  both(z=>{
    // Lamps on the shoulders of the wings
    const L=[.905,.735,.575*z];lamp(kit,L,.082,{bowl:blue,deep:.055});at(L,[],()=>hoop([.003,0,0],.086,.009,chrome,[0,Math.PI/2,0],40));tube([[.86,.68,.56*z],[.83,.6,.555*z]],.03,blue,{n:10})
    at([.965,.555,.55*z],[0,-.75*z,.2],()=>{turned([[0,.036],[.01,.036],[.014,.03]],chrome,{n:28});ball([.012,0,0],[.018,.028,.028],amber)})
    at([-1.045,.5,.41*z],[0,.75*z,-.05],()=>{turned([[0,.001],[-.012,.03],[-.004,.04],[.02,.04]],chrome,{n:28});ball([-.012,0,0],[.016,.029,.029],red)})
    fit(.36,.755,()=>{pad([0,.008,0],[.075,.022,.03],amber,[],.008);pad([0,.002,0],[.09,.012,.04],chrome,[],.005)},{lo:3})
    draw.trim(c,span(.6,3.45,20).map(v=>[3.0,v]),.006,silver,{n:6,off:.001});draw.trim(c,span(1.85,3.9,30).map(t=>[t,.5]),.006,chrome,{n:6,off:.003})
    bar([1.02,.34,.36*z],[1.09,.325,.36*z],.013,black);bar([-.98,.4,.32*z],[-1.13,.385,.32*z],.013,black)
    // Mirror beside the screen
    bar([.6,.95,.42*z],[.66,1.0,.52*z],.006,chrome);at([.66,1.01,.55*z],[],()=>{ball([.012,0,0],[.022,.036,.05],chrome)})
  })
  // Louvres for the engine on the right, its flap below
  for(let i=0;i<9;i++)draw.trim(s,draw.side(s,[[-.86,.585-i*.0135],[-.68,.59-i*.0135]],{below:4}),.0045,blue,{n:5,off:.002})
  seam([[-.9,.61],[-.62,.62],[-.6,.45],[-.86,.45]],.0028,black)
  bumper(draw,[[.985,.31,.62],[1.03,.315,.565],[1.115,.32,.4],[1.165,.32,.2],[1.18,.32,0]],{r:.04,thin:.5,tip:.6,look:silver});bumper(draw,[[-.82,.38,.55],[-1.0,.38,.5],[-1.12,.38,.34],[-1.155,.38,.17],[-1.165,.38,0]],{r:.038,thin:.5,tip:.6,look:silver})
  // Rear: engine lid with the lamp of the plate, hinges, filler, rack points; a round badge in front
  at([-1.015,.7,0],[0,0,-.55],()=>{ball([0,0,0],[.05,.055,.1],white);pad([-.045,.0,0],[.02,.05,.11],chrome,[],.012);pad([-.055,0,0],[.01,.032,.085],red,[],.008)});plate(kit,[-1.115,.52,0],[.28,.2],['#dcdcd6','paint'],[0,0,-.04]);pad([-1.105,.52,0],[.008,.22,.3],black,[0,0,-.04],.004)
  at([-.93,.79,.2],[0,0,.8],()=>{can(kit,[0,0,0],.026,.03,black)});for(const z of [-.33,.33])at([-.9,.77,z],[0,0,.8],()=>ball([0,0,0],[.018,.014,.03],chrome))
  at([1.0,.765,0],[0,0,.42],()=>{turned([[0,.034],[.006,.034],[.008,.028],[.008,.001]],chrome,{n:32});for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2;ball([.008,Math.sin(a)*.0125,Math.cos(a)*.0125],[.003,.011,.011],i%2?['#e8ebec','gem']:['#2b67ad','gem'],{n:10})}});for(const z of [1,-1])tube([[.998,.765,.045*z],[.985,.768,.13*z]],[[.004,.006],[.002,.003]],chrome,{n:6})
  tube([[.9,.875,.2],[.85,.96,.12],[.79,1.035,.03]],.0038,chrome,{n:6})
  // Inside: a bench for two or three, the wheel on the door
  seat(kit,[-.14,.5,0],.96,cloth,{back:.46,lean:.22,pleats:8,deep:.44,thick:.11});box([.15,.27,0],[1.2,.03,1.0],['#393c3f','rubber']);pad([-.56,.6,0],[.34,.3,.8],['#4c565f','cloth'],[],.05);steering(kit,[.42,.86,-.22],.185,{look:['#d9d4c4','paint'],arms:2,lean:.62,column:.36,thick:.009,metal:silver});at([.72,.86,-.22],[0,0,-.4],()=>{can(kit,[0,0,0],.05,.05,black,'x');ball([-.03,0,0],[.004,.04,.04],['#e8e4d6','paint'])});bar([.1,.5,-.46],[.12,.68,-.46],.008,chrome);ball([.12,.69,-.46],.018,black)
  // Below: frame of tubes, engine before the rear axle
  for(const z of [1,-1])tube([[1.0,.26,.3*z],[.6,.24,.3*z],[-.3,.24,.28*z],[-.95,.4,.28*z]],.025,dark,{n:8});box([0,.28,0],[1.3,.05,1.0],dark);box([-.72,.43,0],[.62,.16,.84],dark);box([.8,.32,0],[.42,.12,.7],dark);can(kit,[-.45,.3,.2],.09,.3,['#8d9092','metal'],'z');bar([-.75,.245,-.3],[-.75,.245,.3],.03,black);for(const z of [1,-1])bar([.62,.32,.4*z],[.75,.245,.52*z],.026,black)
  tube([[-.55,.26,-.32],[-.8,.27,-.42],[-1.12,.27,-.42]],.018,silver,{n:8})
  const w=wheel({r:.245,wide:.122,rim:.138,style:'disc',colour:silver,capR:.075,n:8})
  return rolling(kit.made(),[[-.75,.245,.26,w],[-.75,.245,-.26,w],[.75,.245,.585,w],[.75,.245,-.585,w]])
}
