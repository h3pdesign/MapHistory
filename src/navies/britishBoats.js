// Destroyers, escorts and submarines of Britain and the Commonwealth. A list for `flotilla` in ./centralBoats.js gives both the class and what stands on its decks:
// british.js enrols the class, ./centralPlans.js adds the deck plan for the model on its stand.
// Lengths, beams, guns, tubes and funnels follow published sources (data/navies/british-classes.txt); houses, bridges, heights and colours are set by hand after photographs.
import {flotilla} from './centralBoats.js'
import {body,oval,sub} from '../famousCraft.js'
import {classOf} from '../steelShip.js'

const nose=(a,b,w)=>[[a,w*.3],[a+.003,w*.66],[a+.008,w*.92],[a+.013,w],[b,w]],round=v=>Math.round(v*100)/100
const home={grey:[.17,.19,.2],hull:[.145,.165,.175]},old={grey:[.15,.158,.162],hull:[.13,.138,.142]},western={grey:[.36,.41,.42],hull:[.32,.38,.4]}
const single=list=>list.map(([f,y,dir])=>[f,y,dir,'s47']),twin=list=>list.map(([f,y,dir])=>[f,y,dir,'b4t'])
/** shelter: the deck house under the second gun [from, to, half breadth]. tripod: the foremast on three legs. charges: racks at the stern and throwers. */
function british({shelter,tripod,charges=1,light=[],extra={},plan={},...list}){
  const [,fore,aft]=list.deck,y=round(fore+2.35),[at,top]=list.masts[0],{L}=list
  const [c,p]=flotilla({late:1,paint:home,...list,plan:{light,deckColour:[.13,.14,.145],guns:{s47:'z12',b4t:'b47'},...charges&&{racks:[[.968,1.5,3.6]],throwers:[[.855,list.B*.3]]},...plan}})
  if(shelter)p.houses.push([0,y,nose(...shelter)])
  if(tripod){const m=p.masts[0];m[4]={...m[4],r:.17,cut:round(top*.7),legs:[[at+2.4/L,1.7,round(aft+1.9),round(top*.66)]],meet:round(top*.66),radar:'uk'}}
  return [{...c,...extra},{...p,...plan.directors&&{directors:plan.directors}}]
}
const director=(f,y)=>[[f,0,y,'uk'],[f-.022,0,y,'finder'],[f-.034,1.2,y,'compass']]
const fleet={L:98.5,B:10.1,deck:[6.7,5.5,3.1,2.9],step:.37,bridge:[.236,.312,2.8,3],shelter:[.172,.25,2.6],tripod:1,funnels:[[.375,3.6,2.5,14,.5],[.49,3,2.3,12.8,.5]],banks:[[.575,0,2,4],[.675,0,178,4]],guns:single([[.125,0,0],[.194,7.85,0],[.8,5.4,180],[.885,0,180]]),
  masts:[[.327,25],[.725,16]],boats:[[.4,4.1,7.2],[.455,4.1,6.6]],houses:[[2.2,.75,.845,2.3],[1.6,.525,.548,1.3]],light:[[.432,1.5,5,90,'202'],[.62,1.2,0,90,'20']]}
const slim={L:105.2,B:10.7,deck:[7,5.7,3.2,3],step:.38,bridge:[.236,.315,2.9,3],shelter:[.17,.25,2.7],tripod:1,funnels:[[.4,4.8,2.7,14.6,1]],banks:[[.555,0,2,4],[.665,0,178,4]],guns:single([[.12,0,0],[.188,8.05,0],[.79,5.5,180],[.875,0,180]]),
  masts:[[.33,26],[.72,14]],boats:[[.425,4.3,7.6]],houses:[[2.2,.735,.835,2.4],[2.4,.47,.51,1.7]],light:[[.49,0,5.65,180,'pom'],[.32,3.1,8.1,60,'20'],[.61,1.4,0,90,'20']]}
const veteran={L:95.1,B:9,deck:[6.4,5.1,2.9,2.7],step:.34,bridge:[.222,.285,2.6],shelter:[.165,.235,2.4],funnels:[[.345,2,1.7,14,.1],[.455,3.8,2.2,12.2,.1]],banks:[[.55,0,2,3],[.645,0,178,3]],guns:single([[.115,0,0],[.185,7.45,0],[.76,5.2,180],[.865,0,180]]).map(([f,y,d])=>[f,y,d,'q4']),
  masts:[[.305,25],[.71,17]],boats:[[.385,3.7,7],[.43,3.7,6]],houses:[[2.2,.715,.8,2.1],[1.8,.495,.525,1.5]],light:[[.51,0,4.8,180,'pom']]}

const hunt={L:85.3,B:9.6,deck:[6.9,5.6,3.2,3],step:.47,bridge:[.255,.34,2.7,3],tripod:1,funnels:[[.44,4.2,2.4,13.4,.8]],guns:twin([[.135,0,0],[.795,5.5,180]]),masts:[[.355,24]],boats:[[.5,3.9,7]],houses:[[2.3,.72,.85,2.4],[2.3,.555,.6,1.9]],light:[[.578,0,5.5,180,'pom'],[.345,2.9,7.95,70,'20'],[.66,2,0,100,'20']],plan:{directors:director(.302,11.85)}}

/** Name: [class, deck plan] */
export const boats={
  swift10:flotilla({L:107.8,B:10.4,deck:[6.2,5.2,3.2,3],step:.24,bridge:[.16,.22,2.2],funnels:[[.28,2.6,2,11.6],[.37,2.6,2,11],[.455,2.6,2,11],[.54,2.6,2,11]],banks:[[.63,0,4,1],[.76,0,176,1]],guns:[[.115,0,0,'q4'],[.7,5.2,180,'q4'],[.88,0,180,'q4']],masts:[[.245,25],[.8,17]],boats:[[.41,3.7,6.8]],houses:[[1.9,.68,.72,1.7]],paint:old}),
  walker18:british({...veteran,paint:old}),
  scott18:british({...veteran,L:101.3,B:9.68,guns:[...single([[.115,0,0],[.18,7.45,0],[.405,5.6,180],[.775,5.2,180],[.87,0,180]])],funnels:[[.34,2.6,2,14,.1],[.468,3.6,2.2,12.6,.1]],boats:[[.375,3.9,7],[.43,3.9,6]],houses:[[2.2,.73,.81,2.2],[2.7,.392,.418,1.6]],paint:old}),
  acasta30:british({...fleet,B:9.83,bridge:[.236,.3,2.7,3],tripod:0,masts:[[.318,26],[.725,17]],light:[[.432,1.4,5,90,'bare']],plan:{directors:[[.27,0,11.75,'finder'],[.258,1,11.75,'compass']]}}),
  hero36:british({...fleet,plan:{directors:director(.284,11.75)}}),
  hardy36:british({...fleet,L:102.7,B:10.4,guns:single([[.12,0,0],[.186,7.85,0],[.432,6.2,180],[.79,5.4,180],[.88,0,180]]),houses:[[2.2,.74,.835,2.3],[3.1,.418,.446,1.6],[1.6,.535,.555,1.3]],light:[[.345,2.7,7.9,80,'202']],plan:{directors:director(.284,11.75)}}),
  onslow41:british({...slim,plan:{directors:director(.284,11.95)}}),
  savage43:british({...slim,L:110.6,B:10.9,deck:[7.6,5.8,3.3,3.1],masts:[[.335,28],[.72,14]],light:[[.612,0,5.6,180,'40'],[.32,3.1,8.2,60,'202'],[.48,2,5.7,90,'202']],houses:[[2.2,.735,.835,2.4],[2.3,.592,.632,1.7],[2.4,.47,.495,1.7]],plan:{directors:director(.284,12.05)},extra:{clipper:2.4}}),
  ledbury42:british({...hunt,shelter:[.185,.27,2.5],guns:twin([[.135,0,0],[.212,7.95,0],[.795,5.5,180]])}),
  // The two other types of the Hunt class: the first with two mounts, the third with a pair of torpedo tubes and an upright funnel
  quantock40:british({...hunt,B:8.84}),
  talybont42:british({...hunt,funnels:[[.435,4,2.4,13.6,0]],banks:[[.655,0,2,2]],light:[[.578,0,5.5,180,'pom'],[.345,2.9,7.95,70,'20'],[.735,0,5.5,180,'20']],masts:[[.355,23]]}),
  river42:british({L:91.8,B:11.2,deck:[7.2,5.4,3.6,3.6],step:.72,bridge:[.315,.4,3.2,3],shelter:[.23,.33,2.8],tripod:1,funnels:[[.52,3.4,2.5,13.4,.3]],guns:[[.165,0,0,'s47'],[.875,0,180,'s47']],masts:[[.425,26]],boats:[[.55,4.7,7.4],[.6,4.7,7]],houses:[[2.1,.45,.69,2.9]],paint:western,
    light:[[.39,3.4,7.7,60,'20'],[.665,2.2,7.6,110,'20'],[.63,3.4,5.5,110,'20']],plan:{directors:[[.345,1,11.75,'compass']],cowls:[[.475,1.9,7.6,1.8,.36],[.57,1.9,7.6,1.8,.36]],boxes:[[.262,0,7.75,1.7,2.4,1],[.94,.8,0,1,.6,.6]],racks:[[.965,1.5,3.2]],throwers:[[.8,3.8],[.84,3.6]],floats:[[.48,3.4]]}}),
  loch44:british({L:93.6,B:11.8,deck:[8,5.8,3.7,3.7],step:.7,bridge:[.33,.415,3.3,3],shelter:[.235,.345,3.1],tripod:1,funnels:[[.535,3.4,2.6,13.6,.2]],guns:[[.165,0,0,'s47']],masts:[[.44,29]],boats:[[.57,4.9,7.4],[.62,4.9,7]],houses:[[2.1,.46,.69,3]],paint:western,
    light:[[.655,0,8,180,'pom'],[.4,3.5,8.2,60,'202'],[.8,0,0,180,'202']],extra:{clipper:2},plan:{directors:director(.365,12.25),cowls:[[.49,1.9,8,1.8,.36],[.585,1.9,8,1.8,.36]],boxes:[[.262,1.1,8.2,2,1.6,1.5],[.292,-1.1,8.2,2,1.6,1.5],[.94,.8,0,1,.6,.6]],racks:[[.965,1.5,2.6]],throwers:[[.86,3.8]]}}),
  // American destroyer escorts: flush deck, 3 inch guns; the short type with diesels and a low funnel, the long one with turbines
  evarts43:british({L:88.2,B:10.7,deck:[6.6,4.9,3.3,3.5],bridge:[.29,.355,2.8,3],shelter:[.2,.3,2.7],funnels:[[.46,3.2,2.6,11.2,0]],guns:[[.13,0,0,'q3'],[.225,7.2,0,'q3'],[.8,0,180,'q3']],masts:[[.375,25]],boats:[[.52,4.3,7]],houses:[[2.2,.36,.68,2.8]],paint:western,
    light:[[.72,0,2.4,180,'40'],[.4,3.3,5.9,60,'20'],[.56,3.3,5.4,110,'20'],[.63,3,5.4,110,'20']],plan:{directors:[[.31,1,11.2,'compass']],boxes:[[.178,0,0,1.7,2.4,1]],racks:[[.955,1.6,4]],throwers:[[.85,3.6],[.89,3.3]],floats:[[.42,3.6],[.6,3.6]]}}),
  buckley43:british({L:93.3,B:11.3,deck:[6.8,5,3.4,3.6],bridge:[.285,.35,2.9,3],shelter:[.2,.295,2.8],funnels:[[.45,3.4,2.4,14,0]],guns:[[.13,0,0,'q3'],[.225,7.3,0,'q3'],[.81,0,180,'q3']],masts:[[.37,27]],boats:[[.51,4.6,7.4]],houses:[[2.2,.355,.7,3]],paint:western,
    light:[[.735,0,2.4,180,'40'],[.395,3.5,6,60,'20'],[.55,3.5,5.6,110,'20'],[.64,3.2,5.6,110,'20']],plan:{directors:[[.305,1,11.3,'compass']],boxes:[[.178,0,0,1.7,2.4,1]],racks:[[.955,1.7,4.2]],throwers:[[.86,3.8],[.9,3.4]],floats:[[.42,3.8],[.6,3.8]]}}),
  // Destroyers before and in the First World War
  scimitar18:british({L:84.1,B:8.16,deck:[6.2,4.9,2.7,2.5],step:.335,bridge:[.215,.28,2.4],funnels:[[.36,2.4,1.9,11.6,.1],[.475,3.2,2.1,10.8,.1]],banks:[[.57,0,2,2],[.665,0,178,2]],guns:[[.12,0,0,'q4'],[.625,3.9,180,'q4'],[.87,0,180,'q4']],masts:[[.3,23],[.72,14]],boats:[[.4,3.4,6.6]],houses:[[1.6,.605,.645,1.2],[1.9,.745,.79,1.4]],light:[[.515,0,3.9,180,'pom']],paint:old}),
  tartar09:flotilla({L:82.3,B:7.8,deck:[5.2,4.6,2.6,2.4],step:.24,bridge:[.165,.222,2],funnels:[[.29,1.9,1.6,9.6],[.36,2.2,1.8,9.6],[.435,2.2,1.8,9.6],[.51,1.9,1.6,9.6]],banks:[[.64,0,4,1],[.76,0,176,1]],guns:[[.115,0,0,'q4'],[.88,0,180,'q4']],masts:[[.25,21]],boats:[[.4,2.9,6]],houses:[[1.7,.675,.715,1.4]],paint:old}),
  acorn10:flotilla({L:75,B:7.7,deck:[5,4.5,2.5,2.3],step:.255,bridge:[.17,.232,1.9],funnels:[[.295,1.7,1.4,11.4],[.375,3,1.9,9.4],[.5,2.2,1.7,9.4]],banks:[[.6,0,4,1],[.74,0,176,1]],guns:[[.12,0,0,'q4'],[.44,2.2,80,'q3'],[.88,0,180,'q4']],masts:[[.262,20],[.69,13]],boats:[[.34,2.8,5.8]],houses:[[1.6,.655,.695,1.3]],paint:old}),
  acheron11:flotilla({L:75,B:7.8,deck:[5,4.5,2.5,2.3],step:.255,bridge:[.17,.232,1.9],funnels:[[.32,2.4,1.8,10.6],[.475,3.2,1.9,9.4]],banks:[[.6,0,4,1],[.74,0,176,1]],guns:[[.12,0,0,'q4'],[.405,2.2,80,'q3'],[.88,0,180,'q4']],masts:[[.262,20],[.69,13]],boats:[[.36,2.8,5.8]],houses:[[1.6,.655,.695,1.3]],paint:old}),
  starling43:british({L:91.3,B:11.7,deck:[7,5.7,3.6,3.4],step:.62,bridge:[.29,.375,3.3,3],shelter:[.2,.3,3],tripod:1,funnels:[[.465,4,2.6,14,.4]],guns:twin([[.145,0,0],[.232,8.05,0],[.775,5.8,180]]),masts:[[.395,25]],boats:[[.5,5,7.6],[.57,5,7]],houses:[[2.2,.71,.84,2.6]],paint:western,light:[[.56,2.6,5.7,100,'40'],[.375,3.6,8.1,60,'202'],[.64,2.6,5.6,120,'202']],plan:{directors:director(.335,11.95),throwers:[[.86,3.6],[.9,3.4],[.82,3.8]]}}),
  yarra36:british({L:81.2,B:11,deck:[6.6,5.4,3.4,3.2],step:.62,bridge:[.29,.37,3.1,3],shelter:[.2,.3,2.8],funnels:[[.465,3.6,2.4,13.2,.3]],guns:[[.145,0,0,'s47'],[.232,7.75,0,'s47'],[.8,5.6,180,'s47']],masts:[[.39,25]],boats:[[.5,4.7,7.4],[.57,4.7,7]],houses:[[2.2,.73,.85,2.6]],light:[[.7,0,0,180,'204']],plan:{directors:[[.325,0,11.65,'finder'],[.31,1,11.65,'compass']]}}),
  bluebell40:british({L:62.5,B:10.1,deck:[6.6,4.7,3.3,3.5],step:.335,bridge:[.315,.41,2.9,2],funnels:[[.505,2.9,2.3,12.2,.2]],guns:[[.165,6.6,0,'q4']],masts:[[.295,18]],boats:[[.525,4,6]],houses:[[2.1,.43,.68,2.6]],paint:western,
    light:[[.655,0,5.6,180,'pom'],[.39,2.9,7.1,50,'20']],extra:{sheer:undefined},plan:{rake:1.2,racks:[[.95,1.4,3]],throwers:[[.74,3.6],[.82,3.4]],tubs:[[.165,0,0,6.55,.95],[.655,0,5.4,6.5,1.7,4.6]],drums:[[.385,[1.4],9.4,11.4,.75]],cowls:[[.455,1.6,5.4,2.2,.4],[.555,1.6,5.4,2.2,.4],[.6,1.3,5.4,1.6,.34]],stern:.62,entry:.36}}),
  armidale42:british({L:56.7,B:9.4,deck:[5.6,4.4,2.7,2.7],step:.4,bridge:[.29,.385,2.6,2],funnels:[[.47,2.3,1.9,10.6,.2]],guns:[[.16,0,0,'q4']],masts:[[.41,16]],boats:[[.53,3.7,5.4]],houses:[[2,.42,.66,2.4]],light:[[.62,0,4.75,180,'40'],[.36,2.6,6.8,60,'20']],
    plan:{rake:.8,racks:[[.95,1.8,2.6]],throwers:[[.74,3.3]],winches:[[.71]],floats:[[.88,2.6]],cranes:[[.93,1.9,0,2.4,2]]}}),
  hadleigh43:british({L:76.8,B:11.2,deck:[7,5,3.4,3.5],step:.4,bridge:[.33,.42,3.1,3],shelter:[.235,.34,2.7],funnels:[[.545,3.2,2.4,13,.3]],guns:[[.17,0,0,'s47']],masts:[[.455,27]],boats:[[.58,4.6,7]],houses:[[2.1,.46,.7,2.8]],paint:western,light:[[.4,3.2,7.3,60,'20'],[.66,2.3,5.6,110,'202']],
    plan:{directors:[[.36,1,11.35,'compass']],cowls:[[.5,1.8,5.4,2,.38],[.6,1.8,5.4,2,.38]],boxes:[[.268,0,7.35,1.8,2.6,1.4],[.93,.8,0,1,.6,.6]],racks:[[.955,0,3]],throwers:[[.8,3.6]]}})
}
const submarineGrey=[.075,.09,.11],east=[.05,.075,.06]
const keel=[[.0,.03,-3.6,-.2,.07]]
/** Submarines of 1916 to 1945 beside the E and U classes in ../famousCraft.js */
export const submarines={
  k17:sub({L:100.6,B:8.1,deep:5.2,top:13,paint:submarineGrey,form:2.3,hull:body(4.05,1.3,-5.2,{fore:.36,aft:.42,full:1.9,bow:[4.2,-2.4],stern:[-.2,-1.6]}),deckHigh:2.6,casing:[[.03,.15,.7],[.1,.8,1.6],[.25,1.5,2.2],[.5,1.8,2.5],[.75,1.6,2.9],[.86,1.3,3.9],[.95,.8,5],[.99,.06,5.2]],
    slots:[[.12,.9,1.1,.6,.35,.18]],sails:[{at:.62,low:oval(7.4,1.15),h:3.1,open:1},{at:.53,low:[[0,.3],[.5,1.1],[9,1.15],[10,.4]],h:1.6,rail:1}],poles:[[3,0,5.7,10.6,.13,'peri'],[4.2,0,5.7,10,.12,'peri']],tallMasts:[[.68,12]],guns:[[.69,4,0,2.7],[.43,3.8,1,2.5]],staff:[.05,3.8],
    men:[[.6,.4,5.75,.2,'glasses',1],[.588,-.45,5.75,-.7,'glasses'],[.57,.3,5.75,2.6]],lids:[[.8,0,1.6,1],[.3,0,1.6,1],[.505,0,1.5,1.5],[.475,0,1.5,1.5]],railings:[[.66,.84],[.12,.42]],
    wires:[[[.68,12,0],[.985,5.2,0]],[[.68,12,0],[.03,1.6,0]]],fins:keel,planes:[[.05,-2.2,.4,3.2,2.3],[.93,1.4,.8,2.8,2]],screws:[[.045,-2.6,1.6,1.1,3]],funnel:[.515,.55,4,8],second:[.475,.55,4,8]}),
  m1:sub({L:90.2,B:7.55,deep:4.9,top:12.4,paint:submarineGrey,form:2.3,hull:body(3.75,1.3,-4.9,{fore:.34,aft:.44,full:2,bow:[2.6,-2.2],stern:[-.3,-1.5]}),deckHigh:2.6,calibre:.305,casing:[[.05,.15,.6],[.12,.8,1.6],[.28,1.6,2.3],[.5,2,2.6],[.72,1.9,2.7],[.86,1.2,3],[.95,.7,3.3],[.99,.06,3.2]],
    slots:[[.12,.9,1.1,.6,.35,.18]],sails:[{at:.6,low:[[0,1.2],[.4,1.7],[3,1.75],[9,1.6],[16,1.2],[17,.3]],h:2.2,y:2.5,rail:1},{at:.565,low:oval(6.8,1.1),h:2.6,y:4.6,open:1}],poles:[[2.8,0,7.2,11.6,.13,'peri'],[4,0,7.2,11,.12,'peri']],big:[.605,4,14,.55],guns:[[.4,2.2,1,2.55]],staff:[.06,3.6],
    men:[[.55,.4,6.3,.2,'glasses',1],[.538,-.45,6.3,-.7,'glasses'],[.8,.4,2.9,2.6]],railings:[[.8,.95],[.14,.38]],lids:[[.84,0,1.4,.9],[.25,0,1.4,.9]],wires:[[[.53,10.6,0],[.985,3.2,0]],[[.51,10.6,0],[.05,1.2,0]]],fins:keel,planes:[[.05,-2.1,.4,3,2.1],[.93,-1,.3,2.6,1.9]],screws:[[.045,-2.4,1.5,1.05,3]]}),
  seal39:sub({L:89.3,B:7.77,deep:5.1,top:12.4,paint:submarineGrey,form:2.4,hull:body(3.85,1.3,-5.1,{fore:.36,aft:.42,full:2,bow:[2.6,-2.2],stern:[1.2,-1.4]}),deckHigh:3.1,casing:[[.004,1.4,2.7],[.05,1.9,2.9],[.2,2.2,3.05],[.5,2.3,3.1],[.72,2.1,3.15],[.86,1.3,3.5],[.95,.7,4],[.99,.06,3.9]],
    slots:[[.06,.9,1.1,.6,.35,.18]],sails:[{at:.605,low:oval(8.4,1.3),h:3.4,open:1.05}],poles:[[3.2,0,6.5,11.4,.14,'peri'],[4.5,0,6.5,10.8,.13,'peri']],guns:[[.67,3.8,0,3.15]],staff:[.03,4.6],men:[[.59,.45,6.1,.2,'glasses',1],[.577,-.5,6.1,-.7,'glasses'],[.72,1,3.15,.6]],
    railings:[[.7,.9],[.05,.45]],lids:[[.02,0,1.2,2],[.82,0,1.6,.9],[.3,0,1.2,.9]],wires:[[[.565,9.6,0],[.985,4,0]],[[.55,9.6,0],[.02,3,0]]],fins:keel,planes:[[.05,-2.1,.4,3.2,2.2],[.92,1.7,.8,2.6,2]],screws:[[.05,-2.5,1.6,1.1,3]]}),
  triton38:sub({L:83.8,B:8.1,deep:4.6,top:11.8,paint:submarineGrey,form:2.4,hull:body(4,1.1,-4.6,{fore:.36,aft:.42,full:2,bow:[3.4,-2.2],stern:[-.1,-1.4]}),deckHigh:2.6,casing:[[.03,.3,1],[.08,.9,1.8],[.2,1.4,2.2],[.45,1.7,2.5],[.7,1.6,2.7],[.84,1.5,3.5],[.92,1.3,4.4],[.97,.8,4.7],[.994,.08,4.4]],
    slots:[[.1,.86,1,.6,.35,.18]],sails:[{at:.61,low:[[0,.05],[.3,.8],[1.4,1.25],[4.5,1.35],[8,1.2],[11.5,1],[13,.25]],h:3.3,open:1.05}],poles:[[3.2,0,5.9,11,.14,'peri'],[4.5,0,5.9,10.4,.13,'peri'],[6,.3,5.9,9,.08,'radar']],guns:[[.665,3.8,0,2.75]],aa:[[.468,3.3,Math.PI,1]],staff:[.04,3.8],
    men:[[.592,.5,5.3,.2,'glasses',1],[.578,-.5,5.3,-.8,'glasses'],[.56,.4,5.3,2.7]],railings:[[.7,.84],[.1,.44]],lids:[[.8,0,1.6,.9],[.25,0,1.4,.9],[.38,0,1.2,.9]],wires:[[[.565,9.2,0],[.985,4.6,0]],[[.55,9.2,0],[.04,1.6,0]]],fins:keel,planes:[[.05,-1.9,.4,3.1,2.2],[.92,2.6,1.2,2.4,2.2]],screws:[[.045,-2.3,1.4,1.05,3]]}),
  seraph42:sub({L:66.1,B:7.24,deep:4.4,top:10.6,paint:submarineGrey,form:2.3,hull:body(3.3,1.05,-4.4,{fore:.34,aft:.42,full:2,bow:[2.4,-2],stern:[-.2,-1.4]}),tanks:[.22,.76,3.62,.2,-2.8],deckHigh:2.3,casing:[[.04,.2,.8],[.1,.7,1.5],[.25,1.1,2],[.5,1.3,2.25],[.72,1.2,2.4],[.85,.95,2.8],[.94,.7,3.3],[.99,.07,3.1]],
    slots:[[.12,.88,1,.55,.35,.17]],sails:[{at:.61,low:oval(8,1.1),h:3.05,open:1}],poles:[[2.8,0,5.3,10,.13,'peri'],[4,0,5.3,9.4,.12,'peri']],guns:[[.68,3.1,0,2.4]],aa:[[.475,2.3,Math.PI,1]],staff:[.05,3.4],men:[[.595,.42,4.75,.2,'glasses',1],[.58,-.45,4.75,-.8,'glasses']],railings:[[.71,.88],[.14,.44]],
    lids:[[.8,0,1.3,.8],[.28,0,1.3,.8]],wires:[[[.56,8.4,0],[.985,3.2,0]],[[.545,8.4,0],[.05,1.2,0]]],fins:keel,planes:[[.05,-1.7,.3,2.6,1.9],[.93,1.9,.8,2.3,1.8]],screws:[[.045,-2.1,1.1,.9,3]]}),
  x7:sub({L:15.7,B:1.77,deep:1.6,top:2.6,flag:.4,staff:[.06,1.5],paint:east,form:2.3,hull:body(.88,.35,-1.5,{fore:.34,aft:.46,full:2,lean:1.8,bow:[.2,-1],stern:[-.25,-.8]}),tanks:[.24,.74,1.12,.2,-1.05],deckHigh:.6,casing:[[.12,.06,.2],[.2,.34,.5],[.5,.42,.6],[.78,.36,.55],[.88,.06,.3]],
    sails:[{at:.52,low:oval(1.1,.2),h:.22,y:.55}],poles:[[.3,0,.6,2.4,.035,'peri'],[1.6,.12,.6,1.7,.05,'snort']],lids:[[.66,0,.62,.56],[.4,0,.62,.56]],seams:[.24,.36,.48,.6,.74],men:[[.44,0,.6,0,'stand',1]],railings:[],fins:[[.0,.06,-1.2,.25,.03]],planes:[[.04,-.45,.1,.8,.8]],screws:[[-.01,-.45,0,.42,3]]})
}

// Motor torpedo boats, gun boats and steam gun boats. Their decks are in ./centralPlans.js.
const small=(base,L,B,deck,mast,more={})=>({...classOf(base),L,B,german:0,paint:{grey:[.2,.22,.225],hull:[.18,.2,.205]},deck:[[0,deck]],sheer:[[0,.45],[.3,.1],[1,-.35]],masts:[mast],single:[],guns:[],houses:[],funnels:[],tubes:[],battery:[],boats:undefined,...more})
const long={sheer:[[0,1.1],[.3,.3],[1,-.3]]}
export const craft={
  cmb40:small('mas15',13.7,2.59,.95,[.6,2.6,'p',0],{sheer:[[0,.2],[.3,.05],[1,-.35]]}),
  cmb55:small('mas15',18.3,3.35,1.15,[.56,3.4,'p',0],{sheer:[[0,.25],[.3,.05],[1,-.4]]}),
  mtb1:small('mas15',18.4,4.22,1.55,[.5,5,'p',0]),
  vosper40:small('mtb102',22.1,5.84,1.75,[.5,6.6,'p',0]),
  mgb81:small('mtb102',21.9,6.27,1.8,[.47,6.8,'p',0]),
  fairmilec41:small('mtb102',33.5,5.31,2.1,[.43,9,'p',0],long),
  fairmiled42:small('mtb102',35.1,6.48,2.2,[.41,9.4,'p',0],long),
  greygoose42:small('mtb102',44.4,7.11,2.5,[.4,11.5,'p',0],long)}
