// Japanese destroyers, torpedo boats and escorts of both World Wars that fought in none of the 3D battles: for each the class and what stands on its decks.
// ./japanese.js enrols the classes, ./japanesePlans.js adds the deck plans for the model on its stand.
// Lengths, beams, guns, tubes and funnels follow published sources (data/navies/japanese-classes.txt); houses, heights and small things are set by hand after photographs.
import {trim} from '../steelClasses2.js'
import {classOf} from '../steelShip.js'
import {flotilla} from './centralBoats.js'

const iron={grey:[.17,.185,.19],hull:[.155,.17,.175],deck:[.17,.12,.09]},early={grey:[.2,.215,.22],hull:[.185,.2,.205]},linoleum=[.15,.078,.05]
const at=(base,more)=>({...base,...more}),nose=(a,b,w,end=w)=>[[a,w*.3],[a+.003,w*.66],[a+.008,w*.92],[a+.013,w],[b-.004,w],[b,end]]
const guns=(list,type)=>list.map(([f,y,dir])=>[f,y,dir,type]),shields={j12k:'z12',j5s:'u5h'}

// The large destroyers share hull and bridge with the Kagerō class of the battles. Their deck plans change hers: `plan` gets the plans of src/smallCraftPlans.js.
const special=(name,sheer,guns,more,plan)=>[trim(classOf(name),...sheer,guns,more),plans=>at(plans[name],typeof plan==='function'?plan(plans[name]):plan)]
const sheer=[[[0,7.1],[.08,6.3],[.16,5.8],[.25,5.5]],[[.25,3.15],[.6,3],[1,3.1]]]
const akatsuki32=special('fubuki',sheer,[[.16,0,0,'j5'],[.76,5.65,180,'j5'],[.84,0,180,'j5']],{L:118.4,B:10.4,funnels:[[.33,3.2,2.2,15],[.475,4,2.6,14]]},{funnels:[[.342,3.4,2.2,5.5,14.6,1.3,'cap',.3],[.485,4.6,2.9,5.3,14,1.2,'cap',.3]]})
const asashio37=special('kagero',sheer,[[.155,0,0,'j5'],[.745,5.65,180,'j5'],[.825,0,180,'j5']],{L:118.3,B:10.4},{funnels:[[.345,4.8,2.9,5.3,14.4,1.5,'cap',.5],[.49,4.2,2.5,5,13.4,1.2,'cap',.4]],
  light:[[.297,1.3,6.6,90,'202'],[.535,1.9,5.55,90,'202']]})
// One gun less aft: a twin mounting on the deck and a single one before it, back to back
const five=kagero=>({guns:shields,houses:[...kagero.houses.slice(0,3),[0,5.4,[.3,.4,1.9]],[0,5.1,[.46,.53,1.8]],[0,5.3,[.625,.68,1.9]],[0,5.4,[.7,.78,2.2]],[5.4,7.2,[.695,.72,1.2]]],masts:[kagero.masts[0],[.635,0,18.5,.9,{r:.15,cut:12,legs:[[.65,1.5,0,11.5]],yards:[[13.4,2.4]],meet:11.5,shrouds:[-3]}]],light:[[.297,1.3,6.6,90,'202'],[.535,1.9,5.55,90,'202']],
  wires:[[[.29,24],[.641,17.6],.8],[[.283,24],[.02,0],0],[[.645,17.4],[.985,0],.5]]})
const low=[[[0,6.7],[.08,6],[.16,5.5],[.25,5.2]],[[.25,3],[.6,2.8],[1,2.9]]],aft=[[.155,0,0,'j5'],[.752,5.45,180,'j5s'],[.85,0,180,'j5']]
const shiratsuyu36=special('kagero',low,aft,{L:110,B:9.9},k=>({...five(k),racks:[[.972,1.4,2.8]]}))
const hatsuharu33=special('kagero',low,aft,{L:109.5,B:10},k=>({...five(k),banks:k.banks.map(b=>[...b.slice(0,4),3,...b.slice(5)])}))

// The destroyers of the years 1915 to 1927: a short forecastle, behind it a well with torpedo tubes, then the bridge
const well={rake:2.6,back:-1,entry:.42,stern:.62,deckColour:linoleum,guns:shields}
const minekaze20=flotilla({L:102.6,B:9,deck:[6.6,5.4,2.9,2.8],step:.21,bridge:[.262,.318,2.4],late:1,paint:iron,funnels:[[.385,4,2.4,12.4,.9],[.51,4,2.4,12,.8]],banks:[[.236,0,8,2],[.605,0,4,2],[.665,0,176,2]],
  guns:guns([[.13,0,0],[.448,5.5,0],[.73,5.3,180],[.87,0,180]],'j12k'),masts:[[.3,24],[.7,18]],boats:[[.36,3.4,6.6],[.47,3.3,6]],houses:[[2.5,.43,.466,1.5],[2.4,.705,.76,1.7]],plan:{...well,throwers:[[.93,1.5]],racks:[[.97,1.4,2.6]]}})
const kamikaze23=flotilla({L:102.6,B:9.16,deck:[6.8,5.5,2.95,2.85],step:.21,bridge:[.258,.32,2.6,3],late:1,paint:iron,funnels:[[.385,4,2.5,12.6,.9],[.51,4,2.5,12.2,.8]],banks:[[.236,0,8,2],[.605,0,4,2],[.665,0,176,2]],
  guns:guns([[.13,0,0],[.448,5.5,0],[.73,5.3,180],[.87,0,180]],'j12k'),masts:[[.302,25],[.7,18]],boats:[[.36,3.4,6.6],[.47,3.3,6]],houses:[[2.5,.43,.466,1.5],[2.4,.705,.76,1.7]],plan:{...well,throwers:[[.93,1.5]],racks:[[.97,1.4,2.6]]}})
const mutsuki26=flotilla({L:102.7,B:9.16,deck:[7,5.5,2.95,2.85],step:.21,bridge:[.262,.325,2.6,3],late:1,paint:iron,funnels:[[.39,4,2.6,12.8,.9],[.515,3.6,2.3,12.2,.8]],banks:[[.237,0,8,3],[.63,0,176,3]],
  guns:guns([[.13,0,0],[.452,5.5,0],[.735,5.3,180],[.87,0,180]],'j12k'),masts:[[.306,25],[.69,18]],boats:[[.365,3.4,6.6],[.475,3.3,6]],houses:[[2.5,.434,.47,1.5],[2.4,.705,.765,1.7]],more:{clipper:2},plan:{...well,rake:4.4,light:[[.575,1.6,0,90,'202']],throwers:[[.93,1.5]],racks:[[.97,1.4,2.6]]}})
const wakatake22=flotilla({L:85.3,B:7.9,deck:[6,4.9,2.6,2.5],step:.215,bridge:[.272,.33,2.1],late:1,paint:iron,funnels:[[.4,3.4,2.1,11.2,.8],[.525,3.4,2.1,10.8,.7]],banks:[[.244,0,8,2],[.645,0,176,2]],
  guns:guns([[.13,0,0],[.462,5,0],[.755,4.8,180]],'j12k'),masts:[[.31,21],[.7,16]],boats:[[.37,2.9,5.6]],houses:[[2.3,.442,.482,1.4],[2.2,.725,.785,1.5]],plan:{...well,racks:[[.965,1.2,2.4]]}})
const isokaze17=flotilla({L:96.9,B:8.5,deck:[5.9,4.9,2.7,2.5],step:.235,bridge:[.175,.232,2],paint:early,funnels:[[.33,3,2.1,11,.5],[.425,3,2.1,10.6,.5],[.52,3,2.1,10.6,.5]],banks:[[.277,0,8,2],[.62,0,4,2],[.685,0,176,2]],
  guns:guns([[.13,0,0],[.377,5.1,0],[.572,5.1,180],[.86,0,180]],'j12k'),masts:[[.25,23],[.735,17]],boats:[[.45,3.1,6.2]],houses:[[2.4,.36,.394,1.4],[2.4,.556,.588,1.4],[2.1,.745,.785,1.3]],plan:{guns:shields,rake:1.2,deckColour:linoleum}})
const kaba15=flotilla({L:83.6,B:7.3,deck:[4.9,4,2.3,2.1],step:.235,bridge:[.172,.23,1.7,1],paint:early,funnels:[[.31,2.4,1.8,8.6],[.385,2.4,1.8,8.6],[.46,2.4,1.8,8.6],[.535,2.4,1.8,8.6]],banks:[[.615,0,4,2],[.71,0,176,2]],
  guns:[[.13,0,0,'j12k'],[.272,0,60,'q3'],[.575,0,90,'q3'],[.775,3.9,180,'q3'],[.87,0,180,'q3']],masts:[[.25,19],[.745,14]],boats:[[.42,2.6,5.4]],houses:[[1.7,.757,.795,1.1]],plan:{guns:shields,deckColour:linoleum}})

// War-built destroyers with plain lines: boilers and engines in turn, so the funnels stand far apart and the tubes between them
const matsu44=flotilla({L:100,B:9.35,deck:[6.8,5.6,3,2.8],step:.25,bridge:[.2,.272,2.6,3],late:1,paint:iron,funnels:[[.365,3.2,2.2,12.6,.9],[.565,3.2,2.2,12.2,.8]],banks:[[.462,0,4,4]],
  guns:[[.135,0,0,'j5s'],[.79,5.6,180,'j5a']],masts:[[.3,23],[.63,18]],boats:[[.4,3.5,6.6],[.535,3.5,6]],houses:[[2.6,.7,.82,2.2]],plan:{rake:3,back:-.6,transom:1,stern:.7,deckColour:[.16,.17,.172],guns:shields,light:[[.283,1.6,5.6,60,'203'],[.665,2.2,0,100,'203'],[.725,1.4,5.5,120,'20'],[.61,3.4,0,90,'20']],throwers:[[.905,2]],racks:[[.97,1.8,3.6]]}})

// Torpedo boats of 1933 to 1937, as rebuilt after the Tomozuru had capsized in a storm
const chidori34=flotilla({L:82,B:7.4,deck:[5.2,4.3,2.4,2.3],step:.27,bridge:[.225,.29,2,2],late:1,paint:iron,funnels:[[.42,4,2.3,11,1]],banks:[[.56,0,176,2]],guns:guns([[.155,0,0],[.72,4.6,180],[.83,0,180]],'j12k'),masts:[[.31,21],[.64,15]],boats:[[.475,2.8,5.6]],houses:[[2.1,.69,.75,1.5]],
  plan:{rake:3,deckColour:linoleum,guns:shields,light:[[.625,1.3,0,90,'202']],racks:[[.965,1.2,2.2]],throwers:[[.9,1.4]]}})
const otori36=flotilla({L:88.5,B:8.18,deck:[5.8,4.7,2.6,2.5],step:.27,bridge:[.215,.285,2.2,2],late:1,paint:iron,funnels:[[.405,4.4,2.4,11.6,1]],banks:[[.555,0,176,3]],guns:guns([[.15,0,0],[.715,4.8,180],[.83,0,180]],'j12k'),masts:[[.305,22],[.64,16]],boats:[[.465,3.1,6]],houses:[[2.2,.685,.745,1.6]],
  plan:{rake:3.4,deckColour:linoleum,guns:shields,light:[[.625,1.5,0,90,'202']],racks:[[.965,1.3,2.4]],throwers:[[.9,1.5]]}})

// Escorts, the "ships of the sea defence". The first two classes were built with care, those of 1944 from straight plates.
const escort=more=>flotilla({late:1,paint:iron,banks:[],masts:[[.36,21],[.64,14]],...more})
const shimushu40=escort({L:77.7,B:9.1,deck:[6.4,5.2,3.4,3.3],step:.33,bridge:[.255,.34,2.7,2],funnels:[[.47,3.4,2.4,12,.8]],guns:guns([[.16,0,0],[.69,5.9,180],[.82,0,180]],'j12k'),boats:[[.44,3.5,6.4],[.55,3.4,5.6]],houses:[[2.4,.56,.725,2]],
  plan:{rake:2.6,deckColour:linoleum,guns:shields,light:[[.405,2.7,5.5,80,'203'],[.6,1.2,5.9,120,'203']],racks:[[.965,1.7,4.4]],throwers:[[.88,2.2],[.92,2]]}})
const mikura43=escort({L:78.8,B:9.05,deck:[6.2,5.1,3.3,3.1],step:.3,bridge:[.235,.32,2.6,2],funnels:[[.46,3.2,2.3,11.6,.8]],guns:[[.15,0,0,'j12k'],[.735,5.7,180,'j10t']],boats:[[.42,3.4,6.4],[.54,3.4,5.6]],houses:[[2.4,.56,.765,2.1]],
  plan:{rake:2.2,transom:1,stern:.72,deckColour:[.16,.17,.172],guns:{...shields,j10t:'j10'},light:[[.345,2.2,0,70,'203'],[.6,1.3,5.7,110,'203'],[.665,1.4,5.7,110,'20']],racks:[[.965,1.9,6]],throwers:[[.86,2.4],[.89,2.4],[.92,2.3]]}})
const ukuru44=escort({L:78.8,B:9.1,deck:[6.2,5.1,3.3,3.1],step:.3,bridge:[.235,.32,2.6,2],funnels:[[.46,3,2,11.4,.4]],guns:[[.15,0,0,'j12k'],[.735,5.7,180,'j10t']],boats:[[.42,3.4,6.4],[.54,3.4,5.6]],houses:[[2.4,.56,.765,2.1]],
  plan:{rake:1.8,transom:1,stern:.78,deckColour:[.16,.17,.172],guns:{...shields,j10t:'j10'},light:[[.345,2.2,0,70,'203'],[.6,1.3,5.7,110,'203'],[.665,1.4,5.7,110,'20'],[.38,3,0,90,'20']],racks:[[.965,1,6]],throwers:[.83,.85,.87,.89,.91,.93].map(f=>[f,2.9])}})
// The numbered escorts: one gun on the forecastle, one aft, and depth charges over the whole stern; type C with diesel engines, type D with a taller funnel for boilers
const cd1=escort({L:67.5,B:8.4,deck:[5.6,4.6,2.9,2.7],step:.3,bridge:[.235,.32,2.4,2],funnels:[[.47,2.4,1.8,9.8,.3]],guns:[[.14,0,0,'j12k'],[.745,0,180,'j12k']],boats:[[.43,3,5.6]],houses:[[2.2,.54,.68,1.8]],
  plan:{rake:1.6,transom:1,stern:.8,deckColour:[.16,.17,.172],guns:shields,light:[[.36,2.4,0,70,'203'],[.6,1.2,5,110,'203']],racks:[[.965,.9,6]],throwers:[.8,.83,.86,.89,.92,.94].map(f=>[f,2.6])}})
const cd2=escort({L:69.5,B:8.6,deck:[5.7,4.7,3,2.8],step:.3,bridge:[.235,.32,2.4,2],funnels:[[.485,3,2.3,11.6,.3]],guns:[[.14,0,0,'j12k'],[.75,0,180,'j12k']],boats:[[.42,3.1,5.6]],houses:[[2.3,.55,.69,1.9]],
  plan:{rake:1.6,transom:1,stern:.8,deckColour:[.16,.17,.172],guns:shields,light:[[.365,2.4,0,70,'203'],[.61,1.2,5.2,110,'203']],racks:[[.965,.9,6]],throwers:[.81,.84,.87,.9,.92,.94].map(f=>[f,2.7])}})
// Minesweepers
const w23=flotilla({L:76.2,B:8,deck:[5.2,4.4,2.6,2.5],step:.27,bridge:[.215,.28,2,1],late:1,paint:iron,banks:[],funnels:[[.4,2.6,1.9,10.6,.4],[.51,2.6,1.9,10.2,.4]],guns:guns([[.13,0,0],[.75,0,180]],'j12k'),masts:[[.3,20],[.66,15]],boats:[[.455,2.9,5.6]],houses:[[2.2,.36,.58,1.7]],
  plan:{deckColour:linoleum,guns:shields,light:[[.62,1.2,0,110,'202']],racks:[[.965,1.4,2.6]]}})
const w41=flotilla({L:72.5,B:7.85,deck:[5.4,4.5,2.6,2.5],step:.3,bridge:[.225,.295,2.1,2],late:1,paint:iron,banks:[],funnels:[[.46,3,2,10.6,.5]],guns:guns([[.145,0,0],[.76,0,180]],'j12k'),masts:[[.32,20],[.65,14]],boats:[[.42,2.9,5.6],[.53,2.9,5]],houses:[[2.2,.38,.66,1.7]],
  plan:{rake:2.4,deckColour:linoleum,guns:shields,light:[[.575,1.2,4.8,110,'203'],[.35,2.2,0,80,'20']],racks:[[.965,1.5,3]],throwers:[[.88,2]]}})

/** Name: [class, deck plan] */
export const boats={cd1,cd2,w23,w41,akatsuki32,asashio37,shiratsuyu36,hatsuharu33,minekaze20,kamikaze23,mutsuki26,wakatake22,isokaze17,kaba15,matsu44,chidori34,otori36,shimushu40,mikura43,ukuru44}
