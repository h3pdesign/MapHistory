// Submarines and special craft of ./latin.js: France and Italy. Fields: see src/submarineModel.js and the examples in ../famousCraft.js; p counts from the stern (0) to the bow (1), heights are metres above the water.
// Lengths, beams, guns and tubes are published ones (data/navies/latin-classes.txt); towers, casings and small things are set by hand after photographs.
import {classOf} from '../steelShip.js'
import {body,oval,sub} from '../famousCraft.js'
const at=(base,more)=>({...base,...more}),scire=classOf('scire')
const slate=[.085,.105,.125],ash=[.15,.175,.165]
const watch=(p,y)=>[[p,.45,y,.2,'glasses',1],[p-.014,-.5,y,-.8,'glasses']],wires=(p,y,bow,stern)=>[[[p,y,0],[.985,bow,0]],[[p-.02,y,0],[.03,stern,0]]],rails=(...list)=>({railings:list})
/** Two periscopes behind the front of the tower, from the foot to the head */
const peris=(from,foot,head,step=1.2)=>[[from,0,foot,head,.13,'peri'],[from+step,0,foot,head-.6,.11,'peri']]
/** A long casing for a boat with a raised bow: height amidships and at the bow, half breadth */
const deck=(mid,bow,w)=>[[.005,.12,mid*.45],[.05,w*.5,mid*.7],[.2,w*.85,mid*.92],[.5,w,mid],[.7,w*.9,mid*1.05],[.85,w*.62,mid+(bow-mid)*.55],[.95,w*.33,mid+(bow-mid)*.9],[.998,.05,bow]]

const redoutable=sub({L:92.3,B:8.2,deep:4.7,top:12.6,paint:slate,form:2.4,hull:body(4.1,1.1,-4.6,{fore:.36,aft:.42,full:2,bow:[2.6,-2],stern:[.2,-1.3]}),deckHigh:2.6,casing:deck(2.6,4.4,2.1),slots:[[.08,.95,.8,.45,.25,.18],[.1,.92,.8,.45,.55,.18]],
  sails:[{at:.605,low:[[0,.5],[.25,1],[1,1.35],[4,1.5],[9.6,1.4],[12.2,1.1],[13,.4]],h:2.2,rail:1},{at:.592,low:oval(6.2,1.2),h:1.5,y:4.8,open:1.05}],poles:peris(3.2,6.3,11.8),guns:[[.665,4.5,0,2.75]],aa:[[.49,4.85,Math.PI,2]],collars:[],staff:[.03,3.6],men:[...watch(.572,5.35),[.66,1.2,2.75,2.7]],stay:1.2,
  wires:wires(.55,8.2,4.6,1.6),lids:[[.8,0,2,.9],[.24,0,2,.9],[.38,0,.9,.8],[.735,.5,.8,.7]],...rails([.71,.95],[.1,.42]),fins:[[.0,.02,-3.8,-.5,.08]],planes:[[.06,-2,.5,3.4,2.4],[.91,2.4,1,2.3,2.6]],screws:[[.045,-2.3,1.4,1.1,3]]})
const requin=sub(at(redoutable,{L:78.3,B:6.84,deep:5.1,top:11,hull:body(3.42,1,-4.6,{fore:.36,aft:.42,full:2,bow:[2.2,-1.8],stern:[.1,-1.2]}),deckHigh:2.3,casing:deck(2.3,3.6,1.7),sails:[{at:.6,low:[[0,.4],[.25,.85],[1,1.1],[4,1.25],[7.6,1.15],[9.4,.4]],h:1.9,rail:1},{at:.59,low:oval(5,1),h:1.3,y:4.2,open:1}],poles:peris(2.7,5.5,10.2),guns:[[.67,4.5,0,2.45]],aa:[],staff:[.03,3.2],men:watch(.568,4.6),wires:wires(.55,7,3.8,1.4),screws:[[.045,-2.2,1.2,1,3]]}))
// The boats of 600 tons: Circé, Argonaute, Diane and the later Minerve
const six={L:62.5,B:6.2,deep:4,top:10,paint:slate,form:2.3,hull:body(3.1,.95,-3.9,{fore:.36,aft:.42,full:2,bow:[2.1,-1.7],stern:[.1,-1.1]}),deckHigh:2.1,casing:deck(2.1,3.4,1.5),slots:[[.1,.93,.7,.4,.32,.15]],sails:[{at:.605,low:oval(7.4,1.15),h:2.9,open:1}],poles:peris(2.6,5.1,9.4),guns:[[.69,3.6,0,2.2]],staff:[.03,3],men:watch(.575,4.05),
  wires:wires(.55,7,3.6,1.3),lids:[[.82,0,1.2,.8],[.24,0,1.2,.8],[.4,0,.8,.7]],...rails([.73,.93],[.14,.42]),fins:[[.0,.03,-3.3,-.3,.07]],planes:[[.06,-1.7,.3,2.6,1.9],[.92,1.5,.6,2,2]],screws:[[.045,-1.9,1,.85,3]]}
const circe=sub(six),minerve=sub(at(six,{L:68.1,B:5.6,hull:body(2.8,1,-4,{fore:.34,aft:.42,full:2.1,bow:[2.2,-1.7],stern:[.1,-1.1]}),sails:[{at:.6,low:[[0,.4],[.3,.85],[1.4,1.15],[5,1.2],[7.4,.9],[8.4,.3]],h:2.6,open:1}],guns:[[.47,3.6,1,2.2]],aa:[[.505,2.3,Math.PI,2]],men:watch(.573,3.75)}))
// The minelayers carry their mines in wells between the pressure hull and the outer skin, with lids along the casing
const rubis=sub(at(six,{L:65.9,B:7.2,deep:4.3,hull:body(3.6,1.1,-4.2,{fore:.36,aft:.42,full:2,bow:[2.2,-1.7],stern:[.1,-1.1]}),tanks:[.24,.76,3.6,.8,-3.2],casing:deck(2.2,3.4,1.7),guns:[[.69,3.6,0,2.3]],lids:[...[.3,.34,.38,.42,.64,.67,.7,.73].flatMap(p=>[[p,1.15,.9,.7],[p,-1.15,.9,.7]]),[.82,0,1.2,.8],[.22,0,1.2,.8]]}))
// The older boats after Laubeuf, with torpedoes in collars on the casing
const brumaire=sub({L:52.1,B:5.14,deep:3.1,top:8,paint:[.08,.1,.105],form:2.3,hull:body(2.57,.7,-3.1,{fore:.42,aft:.42,full:1.9,bow:[1.5,-.9],stern:[.1,-.9]}),deckHigh:1.5,casing:[[.02,.1,.5],[.06,.5,1],[.2,.85,1.35],[.45,1,1.5],[.7,.95,1.55],[.88,.55,1.7],[.97,.25,1.85],[.998,.04,1.75]],slots:[[.1,.93,.8,.45,.45,.13]],
  sails:[{at:.575,low:oval(3.6,.8),h:1.7,rail:1}],screen:[.577,3.15,1,3.3,.95],poles:[[1.2,0,3.2,7.2,.09,'peri'],[2.2,0,3.2,6.6,.08,'peri']],collars:[[.74,1.15,1.05,4.6],[.33,1.1,1.05,4.6]],guns:[],staff:[.05,3.2],men:watch(.55,3.2),wires:[[[.56,5,0],[.985,1.9,0]],[[.54,5,0],[.03,1.1,0]]],
  lids:[[.66,0,.8,.7],[.42,0,.8,.7],[.24,0,.8,.7]],...rails([.62,.88],[.16,.44]),fins:[[.0,.03,-2.6,-.2,.06]],planes:[[.05,-1.4,.3,2.1,1.5],[.3,.5,1.7,3,1.2],[.93,-1.1,.2,1.9,1.4]],screws:[[.045,-1.5,.95,.75,3]]})

// The Mariotte had a high forecastle that ran to the tower; sailors called her the toothbrush
const mariotte=sub(at(brumaire,{L:64.7,B:4.3,deep:3.8,hull:body(2.15,.8,-3.6,{fore:.3,aft:.4,full:2.1,bow:[1.6,-1.6],stern:[-.3,-1.2]}),casing:[[.03,.1,.5],[.1,.6,1],[.3,1,1.25],[.56,1.1,1.35],[.585,1.1,2.4],[.8,1.05,2.6],[.93,.6,2.8],[.998,.05,2.8]],sails:[{at:.6,low:oval(4,.85),h:1.5,rail:1}],screen:[.602,4,1,3.6,1],men:watch(.575,3.95),collars:[[.4,1.15,.95,4.6]],lids:[[.7,0,.8,.7],[.42,0,.8,.7],[.24,0,.8,.7]],...rails([.63,.9],[.16,.5])}))

// Italy. The boats of 600 tons share the hull of the Scirè with saddle tanks; her cylinders make room for a gun.
const plain=at(scire,{paint:ash,cylinders:undefined})
const sirena=sub(at(plain,{guns:[[.7,4.5,0,2.4]],sails:[{at:.61,low:[[0,.5],[.3,1],[1.4,1.25],[6,1.3],[9,1.1],[10.4,.4]],h:3.1,open:.95}],men:[...watch(.585,4.45),[.69,.95,2.4,2.7]],...rails([.74,.93],[.12,.4])}))
const acciaio=sub(at(sirena,{sails:[{at:.6,low:oval(6.4,1.1),h:2.8,open:.95}],men:[...watch(.578,4.1),[.69,.95,2.4,2.7]]}))
const medium=(L,B,more)=>sub(at(plain,{L,B,deep:5,top:11.2,hull:body(B*.39,1.1,-4.8,{fore:.36,aft:.42,full:2,bow:[2.8,-2],stern:[.1,-1.3]}),tanks:[.2,.8,B/2,.55,-3.5],deckHigh:2.5,casing:deck(2.5,4.1,1.6),slots:[[.08,.94,.75,.42,.3,.17]],sails:[{at:.605,low:[[0,.5],[.3,1],[1.4,1.3],[6.4,1.35],[9.6,1.1],[11,.4]],h:3.2,open:1}],poles:peris(3.2,5.7,10.6,1.4),guns:[[.685,4.5,0,2.65]],staff:[.03,3.6],men:[...watch(.582,4.75),[.675,1,2.65,2.7]],
  wires:wires(.55,7.6,4.2,1.6),lids:[[.82,0,1.6,.9],[.24,0,1.6,.9],[.42,0,.9,.8]],...rails([.73,.94],[.11,.4]),fins:[[.0,.025,-3.9,-.5,.08]],planes:[[.06,-1.9,.4,3,2.1],[.92,1.8,.7,2.4,2.1]],screws:[[.045,-2.2,1.2,1,3]],...more}))
const marcello=medium(73,7.19,{guns:[[.685,4.5,0,2.65],[.44,4.5,1,2.6]]}),archimede=medium(70.5,6.87,{guns:[[.69,4.5,0,2.65],[.43,4.5,1,2.6]]})
const brin=medium(72.5,6.68,{guns:[[.69,4.5,0,2.65]],sails:[{at:.605,low:[[0,.6],[.3,1.1],[1.4,1.4],[8,1.45],[12.4,1.2],[13.6,.5]],h:3.3,open:1}],men:watch(.582,4.85)})
const liuzzi=medium(76.1,6.98,{guns:[[.68,4.5,0,2.65],[.44,4.5,1,2.6]],sails:[{at:.6,low:[[0,.5],[.3,1],[1.4,1.3],[5,1.3],[7.6,1],[8.6,.4]],h:3,open:1}],men:watch(.58,4.55)})
const marconi=medium(76.5,6.81,{guns:[[.68,4.5,0,2.65]],sails:[{at:.595,low:oval(6.6,1.15),h:2.9,open:1}],men:[...watch(.575,4.4),[.67,1,2.65,2.7]]})
const calvi=medium(84.3,7.7,{top:12.4,deckHigh:2.8,casing:deck(2.8,4.6,1.8),guns:[[.67,4.8,0,2.95],[.435,4.8,1,2.9]],sails:[{at:.605,low:[[0,.6],[.3,1.2],[1.6,1.5],[8,1.55],[12,1.3],[13.6,.5]],h:3.4,open:1.05}],poles:peris(3.6,6.2,11.8,1.5),men:watch(.585,5.2),wires:wires(.55,8.2,4.7,1.7)})
const cagni=medium(87.9,7.76,{top:12.4,deckHigh:2.8,casing:deck(2.8,4.6,1.8),guns:[[.665,4.5,0,2.95],[.45,4.5,1,2.9]],sails:[{at:.595,low:oval(7.6,1.25),h:3,open:1}],poles:peris(3.2,5.8,11.6,1.5),men:watch(.575,4.8),wires:wires(.55,8,4.7,1.7)})
const foca=medium(82.9,7.17,{guns:[[.67,4.5,0,2.65]],men:watch(.582,4.75)}),balilla=medium(86.5,7.8,{top:12,deckHigh:2.7,casing:deck(2.7,4.4,1.9),guns:[[.68,4.5,0,2.85]],sails:[{at:.6,low:[[0,.6],[.3,1.1],[1.4,1.45],[7,1.5],[10,1.2],[11.2,.4]],h:3.2,open:1}],men:watch(.578,4.95)})
// Small boats of 1916 after the design of Laurenti
const f1=sub({L:45.6,B:4.22,deep:3.1,top:7.4,paint:[.12,.14,.14],form:2.4,hull:body(2.11,.8,-3,{fore:.34,aft:.42,full:2.1,bow:[1.2,-1.2],stern:[-.1,-1.1]}),deckHigh:1.45,casing:[[.03,.1,.5],[.08,.5,1],[.25,.85,1.35],[.5,1,1.45],[.75,.85,1.5],[.9,.45,1.6],[.985,.05,1.5]],slots:[[.12,.92,.8,.45,.4,.13]],sails:[{at:.58,low:oval(3.2,.8),h:1.8,rail:1}],
  poles:[[1.2,0,3.2,6.8,.09,'peri'],[2,0,3.2,6.2,.08,'peri']],guns:[[.67,3,0,1.55]],staff:[.07,2.9],men:watch(.555,3.25),wires:[[[.56,5,0],[.98,1.7,0]],[[.54,5,0],[.05,.8,0]]],lids:[[.76,0,.8,.7],[.3,0,.8,.7]],fins:[[.0,.03,-2.5,-.2,.06]],planes:[[.05,-1.3,.25,1.9,1.4],[.93,-1,.2,1.6,1.2]],screws:[[.045,-1.4,.75,.65,3]]})
// The midget submarine CB with its two torpedoes hung outside, and the slow torpedo that two divers rode
const cb=sub({L:15,B:3,deep:2,top:3.6,paint:ash,form:2.2,hull:body(1.05,.75,-1.9,{fore:.3,aft:.45,full:2.1,bow:[.35,-1.1],stern:[-.4,-1]}),tanks:[.2,.8,1.25,.3,-1.4],deckHigh:.8,casing:[[.12,.05,.35],[.2,.3,.75],[.5,.42,.85],[.8,.32,.8],[.94,.04,.55]],sails:[{at:.6,low:oval(2.1,.48),h:1.05,open:.5}],poles:[[1,0,1.9,3.5,.05,'peri']],
  collars:[[.56,1.38,.3,5.2]],guns:[],staff:[.1,1.8],men:[[.55,0,.95,.1,'glasses',1]],wires:[],lids:[[.3,0,.6,.5]],fins:[[.0,.05,-1.7,-.2,.04]],planes:[[.06,-.9,.1,1.1,.9]],screws:[[.02,-.9,0,.5,3]]})
const slc=sub({L:7.3,B:.8,deep:.6,top:1.5,flag:.3,paint:[.06,.075,.07],below:[.05,.062,.058],hull:body(.265,.24,-.29,{fore:.2,aft:.3,full:2.2,bow:[.02,-.08],stern:[.02,-.07]}),deckHigh:.24,seams:[.16,.3,.45,.6,.78],guns:[],staff:[.12,.9],
  sails:[{at:.665,low:[[0,.04],[.08,.24],[.2,.27],[.26,.2]],h:.62,y:.2},{at:.52,low:[[0,.05],[.06,.24],[.5,.25],[.56,.06]],h:.3,y:.2}],men:[[.545,0,-.2,0,'sit'],[.38,0,-.2,0,'sit']],fins:[[.0,.05,-.42,.42,.02]],planes:[[.03,0,.04,.4,.3]],screws:[[-.012,0,0,.22,3]]})
// Motor torpedo boats: the fast MAS of 1939 with a step in the hull and the larger MS after a German boat. Their decks are in ./latinPlans.js.
const mas15=classOf('mas15'),mas526=at(mas15,{L:18.7,B:4.7,paint:{grey:[.25,.268,.272],hull:[.225,.243,.248]},deck:[[0,1.35]],sheer:[[0,.45],[.3,.12],[1,-.3]],masts:[[.5,4.6,'p',0]]}),ms11=at(mas526,{L:28,B:4.3,deck:[[0,1.75]],sheer:[[0,.6],[.3,.15],[1,-.3]],masts:[[.44,7.4,'p',0]]})

export const latinCraft={mariotte,mas526,ms11,redoutable34:redoutable,requin26:requin,circe29:circe,minerve36:minerve,rubis,brumaire,sirena33:sirena,acciaio,marcello,archimede34:archimede,brin,liuzzi,marconi40:marconi,calvi35:calvi,cagni,foca37:foca,balilla28:balilla,f1it:f1,cb41:cb,slc}
