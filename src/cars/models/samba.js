import {bodywork,hole,span,table} from '../bodywork.js'
import {amber,black,bumper,chrome,dark,lamp,red,rolling,seat,steering,wheel} from '../parts.js'

// Volkswagen Transporter T1 as the Samba bus of the 1950s with 23 windows. Shaped after its measurements and photographs from the front, rear and side.
const low=['#4d9bab','lacquer'],high=['#ece7d8','lacquer'],hide=['#c9bb98','leather'],canvas=['#b9ad92','cloth']
const back=[-2.6,-2.15,-1.85],front=[1.55,1.95,2.2,2.4]
const lines=table(`
  -1.95,.43,0 -1.94,.43,.42 -1.83,.43,.72 -1.55,.4,.8 -.8,.38,.82 0,.38,.82 .8,.38,.82 1.25,.4,.8 1.55,.43,.68 1.79,.44,.42 1.875,.44,.2 1.89,.44,0
  -1.99,.62,0 -1.98,.62,.43 -1.86,.62,.755 -1.55,.61,.848 -.8,.6,.86 0,.6,.86 .8,.6,.86 1.25,.61,.848 1.57,.62,.72 1.82,.63,.44 1.905,.63,.21 1.92,.63,0
  -2.005,.88,0 -1.995,.88,.43 -1.875,.88,.765 -1.55,.88,.86 -.8,.88,.873 0,.88,.873 .8,.88,.873 1.25,.88,.86 1.56,.88,.73 1.795,.88,.44 1.875,.88,.21 1.89,.88,0
  -2,1.1,0 -1.99,1.1,.43 -1.87,1.1,.757 -1.55,1.1,.852 -.8,1.1,.865 0,1.1,.865 .8,1.1,.865 1.25,1.1,.85 1.53,1.1,.72 1.75,1.1,.435 1.825,1.1,.205 1.84,1.1,0
  -1.985,1.27,0 -1.975,1.27,.425 -1.855,1.27,.745 -1.55,1.27,.838 -.8,1.27,.85 0,1.27,.85 .8,1.27,.85 1.25,1.27,.832 1.5,1.27,.7 1.71,1.27,.425 1.78,1.27,.2 1.795,1.27,0`,back,front)
const cabin=table(`
  -1.985,1.27,0 -1.975,1.27,.425 -1.855,1.27,.745 -1.55,1.27,.838 -.8,1.27,.85 0,1.27,.85 .8,1.27,.85 1.25,1.27,.832 1.5,1.27,.7 1.71,1.27,.425 1.78,1.27,.2 1.795,1.27,0
  -1.96,1.4,0 -1.95,1.4,.42 -1.832,1.4,.73 -1.54,1.4,.815 -.8,1.4,.827 0,1.4,.827 .8,1.4,.827 1.24,1.4,.81 1.47,1.4,.685 1.665,1.4,.42 1.73,1.4,.2 1.745,1.4,0
  -1.92,1.56,0 -1.91,1.56,.41 -1.795,1.56,.71 -1.52,1.56,.787 -.8,1.56,.798 0,1.56,.798 .8,1.56,.798 1.22,1.56,.78 1.42,1.56,.665 1.6,1.56,.41 1.66,1.56,.195 1.675,1.56,0
  -1.875,1.72,0 -1.865,1.72,.4 -1.755,1.72,.685 -1.5,1.72,.755 -.8,1.72,.765 0,1.72,.765 .8,1.72,.765 1.2,1.72,.748 1.37,1.72,.645 1.53,1.72,.4 1.585,1.72,.19 1.6,1.72,0
  -1.905,1.745,0 -1.895,1.745,.41 -1.785,1.745,.705 -1.52,1.745,.777 -.8,1.745,.787 0,1.745,.787 .8,1.745,.787 1.22,1.745,.772 1.43,1.74,.68 1.62,1.735,.42 1.69,1.733,.2 1.705,1.733,0
  -1.82,1.83,0 -1.81,1.83,.35 -1.72,1.83,.58 -1.48,1.845,.655 -.8,1.85,.67 0,1.85,.67 .8,1.85,.67 1.18,1.84,.65 1.36,1.825,.56 1.52,1.81,.35 1.575,1.807,.17 1.59,1.806,0
  -1.62,1.895,0 -1.61,1.895,.22 -1.55,1.895,.37 -1.36,1.905,.42 -.8,1.915,.44 0,1.917,.44 .7,1.915,.44 1.05,1.905,.42 1.18,1.895,.36 1.29,1.88,.22 1.33,1.875,.11 1.34,1.874,0
  -1.4,1.915,0,-2.6 -1.2,1.925,0,-1.6 -.8,1.935,0,-.8 0,1.94,0 .6,1.935,0,.8 .85,1.925,0,1.3 1,1.915,0,1.9 1.1,1.905,0,2.4`,back,front)
const tyre={r:.335,wide:.16,rim:.2,style:'disc',colour:['#e6e0d0','lacquer'],capR:.12,n:10,white:.212,whiteTo:.292}

export function build(){
  // The pale colour runs down the front in a V between two curves
  const vee=t=>t<1.2?4:4-3.42*((t-1.2)/1.2)**1.35
  const side=(a,b)=>[hole([a,b],[.62,2.85],.06,.3),{trim:black,r:.009}],sky=(a,b)=>[hole([a,b],[4.32,4.88],.1,.2),{trim:black,r:.008}]
  const {kit,draw,s,c,both,fit,seam}=bodywork({paint:low,deepWell:.36,
    body:{lines,below:4,base:()=>0,dense:7,layers:[{look:low,to:vee},{look:high,from:vee}],arches:[{x:-1.2,y:.335,r:.4,high:.29,power:3.2},{x:1.2,y:.335,r:.41,high:.37,power:2.4}],cols:[...span(1.3,2.4,24),...span(-2.6,-1.8,8)]},
    cabin:{lines:cabin,cols:64,dense:5,creases:[3,4],layers:[{look:high}],panes:{corner:side(-2.06,-1.7),side1:side(-1.58,-1.05),side2:side(-.94,-.41),side3:side(-.3,.2),side4:side(.31,.8),
      door:[hole([.93,1.48],[.5,2.8],.05,.2),{trim:chrome,r:.007}],screen:[hole([1.6,2.375],[.62,2.82],.05,.3),{trim:black,r:.011}],hatch:[hole([-2.6,-2.16],[.62,2.8],.07,.3,{ends:'b'}),{middle:'a',trim:black,r:.011}],sky1:sky(-1.02,-.5),sky2:sky(-.4,.1),sky3:sky(.2,.68),sky4:sky(.8,1.22)}}
  }),{at,box,bar,pad,ball,tube,turned,ring:hoop}=kit
  // Bright strips along the waist, in pairs, and down the V
  for(const v of [3.86,3.98])draw.trim(s,span(-2.6,1.2,70).map(t=>[t,v]),.0075,chrome,{n:6,off:.003});draw.trim(s,span(1.2,2.4,36).map(t=>[t,vee(t)]),.013,chrome,{n:8,off:.003,flat:.6});draw.trim(s,span(1.35,2.4,36).map(t=>[t,vee(t)-.1*Math.min(1,(t-1.35)*4)]),.006,chrome,{n:6,off:.003})
  // The round emblem: a V above a W in a ring
  at([1.873,.985,0],[0,0,.2],()=>{hoop([0,0,0],.15,.0115,chrome,[0,Math.PI/2,0],48);for(const z of [1,-1]){for(const [a,b] of [[[.135,.055],[.02,.012]],[[.03,.142],[-.125,.07]],[[-.125,.07],[-.005,.018]]])bar([0,a[0],a[1]*z],[0,b[0],b[1]*z],.0105,chrome,.0105,8)}})
  const split=[...span(.62,2.82,12)].map(v=>[c.at(2.4,v),[1,.4,0]]);draw.strip(split,.014,high,{n:8});draw.strip(split.map(([p,n])=>[[p[0]+.012,p[1],p[2]],n]),.005,chrome,{n:6})
  both(z=>{
    const eye=s.at(1.66,s.find(1.66,.86,1,0,4)),n=s.normal(1.66,2),yaw=Math.atan2(n[2],n[0])
    lamp(kit,[eye[0]+.022,eye[1],(eye[2]+.022)*z],.088,{tilt:.05,yaw:yaw*.55*z,deep:.05});at([eye[0],eye[1],eye[2]*z],[0,-yaw*.75*z,.08],()=>hoop([.0,0,0],.099,.013,chrome,[0,Math.PI/2,0],44))
    const w=s.at(1.62,s.find(1.62,1.085,1,0,4));ball([w[0],w[1],w[2]*z],[.022,.034,.034],amber);at([w[0],w[1],w[2]*z],[0,-yaw*z,0],()=>hoop([0,0,0],.036,.005,chrome,[0,Math.PI/2,0],24))
    at([-1.915,.79,.69*z],[0,.6*z,0],()=>{ball([0,0,0],[.02,.075,.045],chrome);ball([-.008,.028,0],[.022,.038,.036],amber);ball([-.008,-.02,0],[.022,.045,.036],red)})
    // Louvres of the engine behind the last side window
    for(let i=0;i<9;i++)fit(-1.46,.93+i*.034,()=>bar([-.135,0,0],[.135,0,0],.0045,black,.0045,6))
    fit(1.02,1.115,()=>{pad([.05,.022,0],[.14,.014,.018],chrome,[],.006);ball([0,.012,0],[.018,.016,.016],chrome)})
    tube([[1.32,1.33,.82*z],[1.36,1.4,.885*z],[1.34,1.46,.91*z]],.007,chrome,{n:8});at([1.335,1.5,.915*z],[0,.15*z,0],()=>ball([0,0,0],[.018,.062,.062],chrome))
    seat(kit,[.78,.92,.36*z],.6,hide,{back:.52,lean:.18,pleats:6,deep:.44,thick:.13})
    tube([[1.79,1.325,(z>0?.5:.02)],[1.76,1.37,(z>0?.34:-.12)],[1.72,1.42,(z>0?.16:-.3)]],.0035,black,{n:6})
    // Rubber strips and the ends of the bumpers, folded round the corners
    tube([[2.05,.385,.55*z],[2.085,.39,.4*z],[2.1,.39,.24*z]],[[.008,.012],[.008,.014],[.008,.012]],black,{n:8});bar([1.7,.38,.45*z],[2.03,.38,.45*z],.018,black);bar([-1.8,.38,.5*z],[-2.12,.38,.5*z],.018,black)
  })
  bumper(draw,[[1.62,.4,.86],[1.86,.4,.79],[2.02,.4,.58],[2.09,.4,.3],[2.105,.4,0]],{r:.082,thin:.42,look:high});bumper(draw,[[-1.7,.4,.86],[-1.95,.4,.81],[-2.1,.4,.6],[-2.13,.4,.3],[-2.135,.4,0]],{r:.075,thin:.42,look:high})
  // Joints: cab doors, two loading doors on the right, flap of the engine and rear window
  seam([[.885,1.27],[.885,.78]]);draw.trim(c,span(0,3,16).map(v=>[.885,v]),.003,black,{n:4});seam([[.885,.78],[1.5,.78],[1.5,1.27]]);
  for(const x of [-.36,.25,.84]){seam([[x,1.27],[x,.46]],.003,black,{sides:[1]});draw.trim(c,span(0,3,16).map(v=>[x,v]),.003,black,{n:4,sides:[1]})}seam([[-.36,.46],[.84,.46]],.003,black,{sides:[1]})
  for(const x of [.19,.31])fit(x,1.1,z=>{if(z>0){pad([0,.022,0],[.1,.013,.016],chrome,[],.005);ball([0,.01,0],[.016,.014,.016],chrome)}})
  seam([[-.78,.4],[.78,.4]],.006,chrome,{n:6,off:.003,flat:.6})
  for(const [a,b] of [[1.04,.8],[.77,.52]]){for(const y of [a,b])draw.trim(s,span(-2.6,-2.12,12).map(t=>[t,s.find(t,y,1,0,4)]),.003,black,{n:4});seam([[-2.12,a],[-2.12,b]])}
  ball([-2.03,.97,0],[.025,.012,.05],chrome);pad([-2.03,.7,0],[.03,.02,.42],low,[],.008);pad([-2.02,.62,0],[.012,.12,.36],black,[],.004);pad([2.145,.39,0],[.008,.1,.4],black,[],.004)
  // Folding roof of cloth over the middle, with its bows, and the gutter
  draw.skin(c,{cols:span(-1.1,.75,28),from:()=>5.35,off:.014,look:canvas,dense:5});for(let i=0;i<7;i++)draw.trim(c,span(5.35,7,12).map(v=>[-1.1+i*.308,v]),.008,canvas,{off:.013,n:6});draw.trim(c,span(-1.1,.75,20).map(t=>[t,5.35]),.012,canvas,{off:.01,n:6});draw.trim(c,span(-2.6,2.4,80).map(t=>[t,4]),.007,high,{n:6})
  // Inside: three rows of seats, a flat floor, a large wheel lying almost level
  box([-.35,.55,0],[2.3,.04,1.56],['#4c4a45','rubber']);box([1.2,.6,0],[.7,.04,1.3],black);box([-1.55,.82,0],[.7,.4,1.4],hide)
  seat(kit,[-.05,.82,.12],1.2,hide,{back:.5,lean:.18,pleats:7,deep:.46,thick:.13});seat(kit,[-.92,.82,0],1.42,hide,{back:.5,lean:.18,pleats:7,deep:.46,thick:.13});for(const x of [-.05,-.92])for(const z of [-.45,.55])bar([x,.56,z],[x,.78,z],.014,chrome);box([.52,.9,0],[.03,.7,1.5],high)
  pad([1.58,1.27,0],[.16,.09,.9],low,[0,0,-.1],.03);at([1.51,1.315,-.36],[0,Math.PI/2,-.5],()=>hoop([0,0,0],.05,.006,chrome,[],30));steering(kit,[1.25,1.3,-.36],.215,{look:['#d9d0b8','paint'],arms:2,lean:1.15,column:.55,horn:true});bar([1.05,.62,0],[.98,.98,0],.007,black);ball([.98,.99,0],.02,black)
  // Under the floor
  box([0,.43,0],[1.5,.06,1.5],dark);box([1.35,.45,0],[.75,.06,.8],dark);box([-1.6,.42,0],[.6,.1,.8],dark);for(const x of [-1.2,1.2])bar([x,.335,-.6],[x,.335,.6],.035,dark);tube([[-1.7,.34,.3],[-2.08,.32,.3]],.02,dark,{n:10})
  const w=wheel(tyre)
  return rolling(kit.made(),[[-1.2,.335,.69,w],[-1.2,.335,-.69,w],[1.2,.335,.695,w],[1.2,.335,-.695,w]])
}
