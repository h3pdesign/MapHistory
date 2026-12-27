// Classes of warships that fought in none of the 3D battles: Germany before 1919, Austria-Hungary, the Ottoman Empire and the smaller navies. Fields as in ../steelClasses.js and ../capitalClasses.js, see ../sovietClasses.js for an example.
// Lengths, beams, guns and the order of turrets, funnels and masts follow published sources (data/navies/central-classes.txt); houses and heights are set by hand after photographs.
// Only the stand and the build of the register load this file.
import {enrol,classOf} from '../steelShip.js'
import {sub,body,oval} from '../famousCraft.js'
import {boats} from './centralBoats.js'
const at=(base,more)=>({...base,...more})
const row=(from,step,n,...more)=>Array.from({length:n},(_,i)=>[from+step*i,...more])
/** Guns on both sides, those before the middle bearing forward. */
const both=(list,z,h,type)=>list.flatMap(f=>[-z,z].map(s=>[f,s,h,f<.5?0:180,type]))
const from=Object.fromEntries('konig seydlitz braunschweig scharnhorst stettin bremen frauenlob wiesbaden rostock regensburg magdeburg emden08 freighter u9 u35'.split(' ').map(k=>[k,classOf(k)]))
const crest=[.6,.6,.57]

// Germany before 1919: light grey over a slightly darker hull
const fleet={grey:[.205,.215,.218],hull:[.165,.175,.18],deck:[.33,.25,.16]},station={grey:[.6,.6,.57],hull:[.6,.6,.57],funnel:[.55,.42,.2],deck:[.36,.27,.17]}
const bayern=at(from.konig,{L:180,B:30,crest,guns:[[.183,0,9.2,0,'g38'],[.262,0,12.6,0,'g38'],[.72,0,12.2,180,'g38'],[.8,0,8.8,180,'g38']],funnels:[[.422,5.6,5,24.5],[.507,5.6,5,24.5]],masts:[[.352,52,'t',33],[.62,38,'p',0]],
  houses:[[.305,.665,13,8.4,3],[.32,.385,10,11.4,3],[.58,.655,9,11.4,2.8]],bridge:[.338,14.4,2],battery:[[.315,.665,8,5.9,'c6']],boats:[.45,.57,12],cranes:[[.555,1],[.555,-1]]})
const wittelsbach={L:126.8,B:22.8,german:1,ram:1,crest,paint:fleet,deck:[[0,8.4],[.77,6]],guns:[[.205,0,9.6,0,'g24'],[.8,0,7.8,180,'g24']],funnels:[[.425,3.8,3.8,22.5],[.545,3.8,3.8,22.5]],masts:[[.31,41,'h',24],[.675,41,'h',23]],
  houses:[[.27,.73,11,8.4,2.7],[.28,.36,9.4,11.1,2.7],[.635,.715,8.4,11.1,2.5]],bridge:[.295,13.8,1],battery:[[.36,.64,5,3.8,'c6'],[.33,.67,2,7.4,'k15c'],[.39,.61,4,11.3,'q3']],boats:[.42,.6,12.4],cranes:[[.488,1],[.488,-1]],nets:1}
const friedrich3=at(wittelsbach,{L:125.3,B:20.4,deck:[[0,9],[.76,6.4]],guns:[[.2,0,10.2,0,'g24'],[.8,0,8,180,'g24']],funnels:[[.41,3.4,3.4,23],[.53,4.4,3.6,23]],masts:[[.3,40,'h',25],[.68,40,'h',24]],
  houses:[[.26,.74,10,9,2.6],[.27,.355,9,11.6,2.6],[.64,.72,8,11.6,2.5]],bridge:[.287,14.2,1],battery:[[.38,.62,3,4.4,'c6'],[.31,.67,3,8,'k15c'],[.37,.63,4,11.8,'q3']],boats:[.4,.6,12.8]})
const brandenburg={L:115.7,B:19.5,german:1,ram:1,crest,paint:fleet,deck:[[0,8],[.55,5.8]],guns:[[.185,0,9.4,0,'g28b'],[.545,0,9,180,'g28s'],[.82,0,7.4,180,'g28b']],funnels:[[.375,3.6,3.4,20.5],[.458,3.6,3.4,20.5]],masts:[[.292,36,'h',21],[.672,36,'h',20]],
  houses:[[.255,.485,9,8,2.6],[.265,.33,8,10.6,2.5],[.6,.735,8,5.8,4.8]],bridge:[.278,13.1,1],battery:[[.29,.42,4,5.2,'q4'],[.61,.72,3,6.6,'q3'],[.35,.45,2,10.8,'q3']],boats:[.37,.47,11.4],cranes:[[.505,1],[.505,-1]],nets:1}
const roon=at(from.scharnhorst,{L:127.8,B:20.2,crest,paint:fleet,deck:[[0,8.6],[.76,6.2]],funnels:row(.345,.082,4,3.6,3.3,22.5),masts:[[.285,41,'p',23],[.705,41,'p',22]],battery:[[.355,.63,3,3.6,'c6'],[.34,.65,2,6.8,'k15c'],[.38,.61,4,9,'q3']],houses:[[.255,.7,10,8.6,2.6],[.26,.315,8.4,11.2,2.7]],bridge:[.272,13.8,1]})
const adalbert=at(roon,{L:126.5,B:19.6,funnels:row(.375,.088,3,3.8,3.4,22.5),masts:[[.292,40,'h',24],[.695,40,'h',23]]})
const heinrich=at(adalbert,{L:126.5,B:19.6,guns:[[.19,0,9.8,0,'g24s'],[.82,0,7.6,180,'g24s']],funnels:[[.42,4.8,3.8,23],[.55,4.8,3.8,23]],battery:[[.37,.63,3,4,'c6'],[.35,.65,2,7.6,'k15c'],[.4,.6,3,9.4,'q3']]})
const furstbismarck=at(adalbert,{L:127,B:20.4,deck:[[0,9.4],[.76,7]],guns:[[.195,0,10.8,0,'g24'],[.805,0,8.6,180,'g24']],funnels:[[.425,4.4,3.8,24],[.55,4.4,3.8,24]],masts:[[.3,42,'h',25],[.69,42,'h',24]],houses:[[.26,.735,10,9.4,2.6],[.27,.335,8.6,12,2.7]],bridge:[.285,14.6,1],battery:[[.37,.63,3,4.8,'c6'],[.33,.67,3,8.2,'k15c'],[.4,.6,3,12.2,'q3']],boats:[.4,.6,13]})
const louise={L:110.6,B:17.4,german:1,ram:1,crest,paint:fleet,deck:[[0,8.4],[.74,6]],guns:[[.18,0,9.4,0,'g21s'],[.835,0,7.2,180,'g21s'],...both([.32],7.2,8.8,'k15c'),...both([.68],7.2,8.8,'k15c')],funnels:[[.42,4.4,3.4,22],[.535,4.4,3.4,22]],masts:[[.275,39,'p',22],[.715,39,'p',21]],
  houses:[[.24,.73,8,8.4,2.5],[.245,.31,7.4,10.9,2.6]],bridge:[.26,13.5,1],battery:[[.42,.58,2,4.4,'c6'],[.38,.62,4,8.8,'q3']],boats:[.38,.62,11.6],cranes:[[.478,1],[.478,-1]]}
const kolberg=at(from.stettin,{L:130.5,B:14,crest,paint:fleet,ram:1,funnels:[[.37,3.4,2.8,19],[.462,3.4,2.8,19],[.554,3.4,2.8,19]],masts:[[.27,40,'p',21],[.71,38,'p',0]],battery:[[.13,.14,1,7.1,'q4'],[.3,.7,4,4.8,'q4'],[.87,.88,1,6.7,'q4']]})
const koenigsberg16=at(from.wiesbaden,{L:151.4,B:14.2,crest,paint:fleet,masts:[[.262,42,'t',23],[.65,37,'p',0]]})
const coeln18=at(koenigsberg16,{L:155.5,funnels:[[.335,4,3.1,19.5],[.435,4,3.1,19.5],[.535,4,3.1,19.5]],bridge:[.235,9.6,2]})
const brummer={L:140.4,B:13.2,german:1,clipper:3,rise:[.8,.2],paint:fleet,deck:[[0,7.2],[.27,4.6]],guns:[],single:[[.125,7.4,0,'s6'],[.4,7.5,0,'s6'],[.79,7.5,180,'s6'],[.88,4.8,180,'s6']],funnels:[[.335,3.8,3,18.5],[.46,3.8,3,18.5],[.56,3.8,3,18.5]],masts:[[.275,38,'t',20],[.66,32,'p',0]],
  houses:[[.195,.262,6.4,7.2,2.6],[.31,.6,5.4,4.6,2.6],[.72,.82,5,4.6,2.7]],bridge:[.235,9.8,2],battery:[[.61,.62,1,7.2,'q3']],boats:[.42,.56,8],tubes:[.68]}
const hela={L:105,B:11,german:1,ram:1,paint:fleet,deck:[[0,6.6],[.28,4.4],[.76,6.2]],guns:[],single:[[.16,6.8,0,'q3'],[.88,6.4,180,'q3']],funnels:[[.4,3,2.4,16],[.5,3,2.4,16]],masts:[[.27,34,'p',0],[.7,32,'p',0]],houses:[[.2,.27,5.4,6.6,2.4],[.36,.56,4.6,4.4,2.2]],bridge:[.235,9,1],battery:[[.32,.7,3,4.6,'q3']],boats:[.36,.6,7]}
const geier={L:83.9,B:10.6,german:1,paint:station,deck:[[0,6.6],[.3,4.4],[.72,6.2]],guns:[],funnels:[[.44,2.6,2.2,14.5],[.53,2.6,2.2,14.5]],masts:[[.24,33,'r',15],[.6,33,'p',15],[.82,29,'p',0]],houses:[[.31,.38,5,4.4,4.4]],bridge:[.345,8.8,1],battery:[[.17,.18,1,6.7,'q4'],[.34,.66,2,4.6,'q4'],[.84,.85,1,6.3,'q4']],boats:[.42,.66,8]}
const iltis={L:65.2,B:9.1,german:1,paint:station,deck:[[0,6.2],[.27,4],[.74,5.8]],guns:[],single:[[.16,6.4,0,'q4'],[.86,6,180,'q4']],funnels:[[.42,2.4,2,13.5],[.53,2.4,2,13.5]],masts:[[.27,29,'p',15],[.68,27,'p',0]],houses:[[.29,.6,5,4,2.4]],bridge:[.315,6.6,1],battery:[[.36,.64,2,4.2,'q3']],boats:[.4,.6,7.6]}
const hohenzollern={L:122,B:14,german:1,ram:1,paint:{grey:[.62,.61,.57],hull:[.62,.61,.57],funnel:[.6,.47,.2],deck:[.36,.27,.17]},deck:[[0,8.6]],guns:[],funnels:[[.4,4,3.4,24],[.53,4,3.4,24]],masts:[[.24,44,'p',0],[.62,46,'p',0],[.82,42,'p',0]],houses:[[.24,.78,9,8.6,2.6],[.27,.7,6.6,11.2,2.5]],bridge:[.29,13.8,1],battery:[[.2,.21,1,8.8,'q3']],boats:[.36,.66,12.4],drums:[[.4,0,20.4,21.4,1.74,1.74]].slice(1)}
// The minelayers Nautilus and Albatross, with a stern that hangs over the water, and the lake steamer Graf von Götzen
const nautilus={L:98.2,B:11.2,german:1,paint:fleet,clipper:2,deck:[[0,7.2],[.24,5]],guns:[],funnels:[[.4,3.2,2.6,16.5],[.5,3.2,2.6,16.5]],masts:[[.26,34,'p',18],[.64,32,'p',0]],houses:[[.18,.25,6,7.2,2.5],[.34,.62,6,5,2.5]],bridge:[.215,9.7,1],battery:[[.14,.15,1,7.4,'q3'],[.34,.62,2,7.6,'q3'],[.86,.87,1,5.2,'q3']],boats:[.4,.56,8.4]}
const goetzen={L:71.6,B:10.1,paint:{grey:[.42,.42,.4],hull:[.16,.17,.172],deck:[.3,.22,.14],funnel:[.06,.062,.065]},deck:[[0,5.2],[.24,3]],guns:[],single:[[.12,5.4,0,'q4']],funnels:[[.52,2.4,2.2,14]],masts:[[.27,22,'p',0],[.72,20,'p',0]],houses:[[.32,.7,8.4,3,2.5],[.34,.66,7,5.5,2.4]],bridge:[.37,7.9,1],battery:[[.88,.89,1,3.2,'q3']],boats:[.5,.64,8.2]}
// Merchant ships as auxiliary cruisers. The guns stood behind flaps.
const raider=at(from.freighter,{crest:undefined}),wolf=at(raider,{L:135,B:17.1,funnels:[[.485,4,3.8,20]]}),moewe=at(raider,{L:124.5,B:14.4,deck:[[0,8.6],[.14,6.4],[.86,8]],funnels:[[.49,3.6,3.2,18.5]],masts:[[.24,30,'p',0],[.76,29,'p',0]],houses:[[.4,.57,11,6.4,2.8],[.41,.55,9.4,9.2,2.6],[.42,.465,8.6,11.8,2.6]],bridge:[.436,14.4,1],single:[[.92,8.4,180,'k15s']],battery:[[.12,.13,1,8.8,'k15s'],[.31,.32,1,6.6,'k15s']],boats:[.48,.55,12]})
const meteor=at(moewe,{L:89.1,B:11.3,funnels:[[.47,3,2.6,15.5]],battery:[[.13,.14,1,8.8,'q3']],single:[[.92,8.2,180,'q3']]})

// Submarines, p counts from the stern (0) to the bow (1)
const u19=sub(at(from.u35,{L:64.2,B:6.1})),u51=sub(at(from.u35,{L:65.2,B:6.4,guns:[[.67,3.7,0,1.98],[.52,3.7,Math.PI,1.9]]}))
const u1=sub(at(from.u9,{L:42.4,B:3.8,deep:3.1,hull:body(1.9,.8,-3.1,{fore:.4,aft:.42,full:1.9,bow:[1.2,-.9],stern:[.1,-.9]}),funnel:[.5,.2,1.6,4.6],guns:[],sails:[{at:.6,low:oval(3,.7),h:1.7,rail:1}],poles:[[1.2,0,3.2,5.4,.08,'peri']]}))
const ub3=sub(at(from.u35,{L:55.3,B:5.8,deep:3.7,hull:body(2.9,.8,-3.7,{fore:.36,aft:.42,full:2,bow:[1.6,-1.2],stern:[.2,-1]}),guns:[[.68,3.5,0,1.9]],tallMasts:undefined,sails:[{at:.6,low:oval(5,1.05),h:2.3,open:.95}],
  wires:[[[.578,6.6,0],[.985,2.4,0]],[[.555,6.6,0],[.03,1.4,0]]]}))
const ub1=sub({L:28.1,B:3.15,deep:3,top:6.4,form:2.1,hull:body(1.57,.7,-3,{fore:.34,aft:.42,full:2,bow:[.8,-1.3],stern:[-.1,-1]}),deckHigh:1.15,casing:[[.06,.08,.6],[.14,.45,.95],[.4,.6,1.1],[.7,.55,1.15],[.92,.25,1.2],[.99,.04,1]],
  slots:[[.14,.9,.6,.4,.3,.12]],sails:[{at:.585,low:oval(2.4,.62),h:1.5,rail:1}],poles:[[1,0,2.6,5,.08,'peri']],guns:[],staff:[.08,2.6],men:[[.555,.15,2.65,.2,'glasses',1]],wires:[[[.56,4.4,0],[.985,1.1,0]],[[.54,4.4,0],[.05,.8,0]]],fins:[[.0,.04,-2.4,-.2,.05]],planes:[[.05,-1.2,.15,1.3,1],[.93,-.9,.15,1.2,.9]],screws:[[.03,-1.3,0,.55,3]]})
// The minelayers of type UC II carry their mines in six shafts under a hump before the tower
const uc2=sub(at(from.u35,{L:50.4,B:5.22,deep:3.7,hull:body(2.61,.85,-3.7,{fore:.34,aft:.42,full:2,bow:[2.4,-1.2],stern:[.1,-1]}),casing:[[.02,.1,.7],[.08,.55,1.3],[.3,.95,1.75],[.55,1,1.85],[.62,1,2.3],[.66,1,2.9],[.86,.8,3.1],[.95,.35,3.1],[.998,.04,2.9]],tallMasts:undefined,
  guns:[[.665,3.2,0,2.95]],lids:row(.7,.034,6,0,3.02,.75,.75),sails:[{at:.575,low:oval(4.2,.95),h:2.3,open:.95}],wires:[[[.555,6.6,0],[.985,2.9,0]],[[.535,6.6,0],[.03,1.4,0]]],men:[[.555,.4,4.1,.2,'glasses',1]]}))
const u139=sub(at(from.u35,{L:92,B:9.1,deep:5.3,top:12,hull:body(4.5,1.2,-5.3,{fore:.38,aft:.42,full:2,bow:[2.4,-1.6],stern:[.3,-1.2]}),deckHigh:2.5,casing:[[.02,.15,.9],[.06,.8,1.6],[.2,1.6,2.2],[.4,2,2.5],[.65,2,2.55],[.85,1.3,2.9],[.97,.4,3.2],[.998,.05,3]],tallMasts:undefined,
  sails:[{at:.59,low:oval(9.5,1.6),h:2.8,open:1.05}],poles:[[3.4,0,5,10.6,.1,'peri'],[4.6,.1,5,10,.1,'peri']],guns:[[.65,5.4,0,2.6],[.47,5.4,Math.PI,2.5]],staff:[.05,5],men:[[.565,.6,4.2,.2,'glasses',1],[.555,-.6,4.2,-.7,'glasses'],[.665,1.2,2.6,2.6]],wires:[[[.555,8.4,0],[.985,3.1,0]],[[.53,8.4,0],[.03,1.8,0]]]}))

const germany={bayern,wittelsbach,friedrich3,brandenburg,roon,adalbert,heinrich,furstbismarck,louise,kolberg,koenigsberg16,coeln18,brummer,hela,geier,iltis,hohenzollern,nautilus,goetzen,wolf,moewe,meteor,u19,u51,u1,ub3,ub1,uc2,u139}
const guns={g38:[12,9.6,3.2,2,13,.52,140],g24:[7.8,6.6,2.6,2,7,.3,130],g24s:[6.6,5.2,2.6,1,7,.3,130],g28b:[7.8,7.2,2.7,2,7.6,.42,130],g28s:[7.8,7.2,2.7,2,5.6,.42,85],g21s:[6,4.6,2.5,1,6.4,.26,130],k15c:[4.2,3.8,2.3,1,4.6,.17,110]}
enrol({...germany,...Object.fromEntries(Object.entries(boats).map(([name,[c]])=>[name,c]))},guns)
