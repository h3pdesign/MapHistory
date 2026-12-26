// Ships of the German navy, 1935 to 1945, for the ships register. Fields as in steelClasses.js. Lengths and beams are those in data/kriegsmarine.txt;
// the order of guns, funnels and masts follows published layouts. The superstructures are simplified and all paint is plain grey.
import {tirpitzCranes,atlantic} from './atlanticClasses.js'
import {scharnhorst as scharnhorst39,gneisenau as gneisenau38} from './scharnhorst.js'
import {blucher as hipper39,eugen} from './hipper.js'
import {boats} from './uboats.js'
const at=(base,more)=>({...base,...more})
const pairs=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])
const mix=(a,b,k)=>a+(b-a)*k
const fleet={grey:[.15,.163,.17],hull:[.1,.112,.12],deck:[.27,.2,.125]},light={grey:[.2,.213,.218],hull:[.125,.137,.143],deck:[.27,.2,.125]},iron={grey:[.175,.187,.192],hull:[.105,.116,.123],deck:[.09,.095,.096]},white={grey:[.33,.34,.335],hull:[.3,.31,.305],deck:[.09,.095,.1]}

// Battleships and cruisers
const tirpitz41=at(atlantic.bismarck41,{paint:{...light,roof:[.17,.18,.185]},struts:tirpitzCranes})
const schlesien36={L:127.6,B:22.2,german:1,ram:1,paint:light,deck:[[0,8.4],[.76,6]],guns:[[.205,0,9.6,0,'k28d'],[.79,0,7.4,180,'k28d']],funnels:[[.42,8,4.4,23],[.56,4.2,3.8,22]],masts:[[.315,40,'h',24],[.68,36,'p',20]],
  houses:[[.28,.72,14,8.4,2.6],[.29,.36,10,11,2.8],[.62,.7,9,11,2.6]],bridge:[.31,13.8,1],battery:[[.36,.64,5,5,'c6']],boats:[.42,.6,12],cranes:[[.52,1],[.52,-1]]}
const koenigsberg29={L:174,B:15.3,german:1,paint:fleet,deck:[[0,8.4],[.72,5.8]],guns:[[.215,0,9.4,0,'k15r'],[.7,1.2,9.6,180,'k15r'],[.79,-1.2,7,180,'k15r'],...pairs([.6],5.6,9.4,'k10')],funnels:[[.43,4.6,3.4,21],[.545,4.6,3.4,21]],masts:[[.345,37,'p',22],[.61,32,'p',0]],
  houses:[[.28,.66,9,8.4,2.6],[.285,.36,8,11,2.8],[.295,.35,7,13.8,2.6],[.6,.66,6,11,2.6]],bridge:[.32,16.4,1],boats:[.4,.52,11.6],cranes:[[.49,1]],tubes:[.75]}
const leipzig31=at(koenigsberg29,{L:177.1,B:16.2,guns:[[.21,0,9.4,0,'k15r'],[.725,0,11.4,180,'k15r'],[.8,0,8.6,180,'k15r'],...pairs([.6],6,9.4,'k10')],deck:[[0,8.4]],funnels:[[.475,7,4,21.5]],tubes:[]})
const nuernberg35=at(leipzig31,{L:181.3,B:16.4,houses:[[.28,.66,9.4,8.4,2.6],[.285,.375,8.6,11,2.8],[.29,.37,7.8,13.8,3],[.3,.36,6.6,16.8,3],[.6,.68,6.4,11,3]],bridge:[.33,19.8,1],funnels:[[.485,7.4,4.2,22.5]],guns:[...leipzig31.guns.slice(0,3),...pairs([.55,.63],6.4,10.4,'k10')]})
const emden25={L:155.1,B:14.3,german:1,paint:fleet,deck:[[0,8],[.27,5.6]],guns:[],single:[[.13,8.6,0,'k15s'],[.195,11,0,'k15s'],[.8,8,180,'k15s'],[.875,6,180,'k15s']],battery:[[.36,.62,2,6,'k15s']],funnels:[[.415,4,3.2,20],[.535,4,3.2,20]],masts:[[.33,38,'p',22],[.64,30,'p',0]],
  houses:[[.23,.68,7.4,5.6,2.8],[.24,.33,7.6,8.4,2.6],[.25,.32,6.8,11,2.6],[.6,.7,5.6,8.4,2.4]],bridge:[.29,13.6,1],boats:[.4,.55,9],cranes:[[.5,1]],tubes:[.72]}
const zeppelin38={L:262.5,B:27,german:1,paint:{...light,flight:[.26,.21,.14]},deck:[[0,11]],island:12.4,flight:{from:.03,to:.96,high:19.6,wide:29,us:1,hangar:[.13,.93],lifts:[.17,.48,.8]},
  guns:[...pairs([.13,.19,.83,.88],12.6,10.4,'k15t'),[.33,12.4,20.2,0,'k10'],[.36,12.4,22.8,0,'k10'],[.62,12.4,22.8,180,'k10'],[.65,12.4,20.2,180,'k10']],houses:[[.38,.6,5.4,19.6,3],[.39,.46,6.4,22.6,3],[.395,.45,6.6,25.6,3],[.47,.57,5.4,22.6,4]],bridge:[.42,28.6,1],funnels:[[.52,11,4.4,32]],masts:[[.445,48,'p',35]]}

// Destroyers, torpedo boats and escorts
const z1934={small:1,german:1,L:119,B:11.3,paint:iron,deck:[[0,6.6],[.3,4.2]],guns:[],single:[[.125,7.2,0,'z12'],[.19,9.4,0,'z12'],[.655,6.8,180,'z12'],[.755,6.8,180,'z12'],[.83,4.8,180,'z12']],funnels:[[.395,4,2.8,15.5],[.53,4,2.8,15]],masts:[[.33,28,'p',0],[.61,20,'p',0]],
  houses:[[.17,.32,6,6.6,2.4],[.23,.31,5.8,9,2.4],[.355,.43,4.4,4.2,2.4],[.5,.56,4.4,4.2,2.4],[.625,.78,5,4.2,2.4]],bridge:[.265,11.4,1],boats:[.35,.4,7],tubes:[.465,.59]}
const z1936=at(z1934,{L:125.1,B:11.8}),z1936b=at(z1934,{L:127,B:12})
const z1936a=at(z1934,{L:127,B:12,guns:[[.145,0,7.4,0,'z15t']],single:[[.655,6.8,180,'z15'],[.755,6.8,180,'z15'],[.83,4.8,180,'z15']]})
const t1923={small:1,german:1,L:87.7,B:8.25,paint:iron,deck:[[0,5.2],[.27,3.1]],guns:[],single:[[.14,5.6,0,'t10'],[.71,5.4,180,'t10'],[.83,3.6,180,'t10']],funnels:[[.375,3,2,11.6],[.48,3,2,11.6]],masts:[[.3,22,'p',0],[.63,16,'p',0]],
  houses:[[.19,.28,4.6,5.2,2.2],[.34,.52,3.2,3.1,1.8],[.66,.75,3.8,3.1,2.2]],bridge:[.24,7.5,2],boats:[.34,.41,5.2],tubes:[.555,.63]}
const t1924=at(t1923,{L:92.6,B:8.65})
const t1935=at(t1923,{L:84.3,B:8.6,deck:[[0,4.8],[.28,2.9]],single:[[.86,3.4,180,'t10'],[.13,5,0,'f2']],funnels:[[.42,3.6,2.2,11]],masts:[[.32,20,'p',0]],houses:[[.2,.29,4.6,4.8,2.2],[.36,.47,3.4,2.9,2],[.7,.8,3.8,2.9,2]],tubes:[.545,.65]})
const t1937=at(t1935,{L:85.2,B:8.9})
const t1939=at(t1923,{L:102.5,B:10,deck:[[0,5.6],[.8,3.8]],single:[[.15,6.2,0,'t10'],[.515,8,180,'t10'],[.73,8,180,'t10'],[.86,4.4,180,'t10']],funnels:[[.375,3.2,2.2,13],[.6,3.2,2.2,13]],masts:[[.32,24,'p',0]],houses:[[.19,.3,5.4,5.6,2.4],[.35,.42,4,5.6,2],[.49,.54,4,5.6,2],[.7,.76,4.4,5.6,2]],bridge:[.255,8,2],tubes:[.45,.66]})
const f1935={small:1,german:1,L:75.9,B:8.8,paint:iron,deck:[[0,5],[.36,3]],guns:[],single:[[.16,5.6,0,'t10'],[.8,3.6,180,'t10']],funnels:[[.45,3.6,2.4,11.6]],masts:[[.32,22,'p',0]],houses:[[.22,.34,5,5,2.2],[.38,.6,4.4,3,2.2],[.66,.73,4,3,2]],bridge:[.27,7.3,1],boats:[.5,.58,5.8]}
const m1935={small:1,german:1,L:68.1,B:8.7,paint:iron,deck:[[0,4.8],[.42,2.9]],guns:[],single:[[.16,5.4,0,'t10'],[.77,5,180,'t10']],funnels:[[.46,2.8,2.2,12]],masts:[[.33,21,'p',0],[.7,14,'p',0]],houses:[[.22,.38,5.2,4.8,2.2],[.42,.6,4.4,2.9,2.2],[.7,.8,4.2,2.9,2]],bridge:[.28,7.1,1],boats:[.52,.6,5.6]}
const m1940=at(m1935,{L:62.3,B:8.9,deck:[[0,4.4],[.44,2.7]],funnels:[[.5,2.2,2,13]],houses:[[.24,.42,5.2,4.4,2.2],[.44,.62,4.6,2.7,2.2],[.7,.8,4.2,2.7,2]],bridge:[.31,6.7,1],boats:[.55,.62,5.4]}),m1943=at(m1940,{L:67.8,B:9})
const s1940={small:1,german:1,L:34.9,B:5.3,paint:white,deck:[[0,2.7],[.3,2]],guns:[],single:[[.1,2.8,0,'f2'],[.56,2.6,180,'f2'],[.86,2.2,180,'f37']],funnels:[[.74,.3,.3,1]],masts:[[.42,8,'p',0]],houses:[[.115,.24,3.4,2.4,.8],[.24,.5,3,2,1.5],[.28,.38,2.4,3.5,1.3]]}
const s1939=at(s1940,{L:32.8,B:5.1}),s1933=at(s1940,{L:32.4,B:5.1,houses:[[.3,.55,3,2,1.4],[.34,.42,2.2,3.4,1.2]]}),s1931=at(s1933,{L:28,B:4.3})

// Merchant ships as auxiliary cruisers, minelayers, tenders and supply ships
const freighter={L:155,B:18.7,german:1,paint:{grey:[.2,.205,.2],hull:[.07,.077,.08],deck:[.2,.15,.095]},deck:[[0,10],[.13,7.4],[.88,9.4]],guns:[],funnels:[[.5,5,4.4,24]],masts:[[.23,34,'p',0],[.77,32,'p',0]],houses:[[.4,.58,14,7.4,3],[.41,.56,12,10.4,2.8],[.42,.47,11,13.2,2.8]],bridge:[.435,16,1],
  single:[[.93,9.8,180,'k15s']],battery:[[.16,.17,1,7.6,'k15s'],[.32,.33,1,7.6,'k15s'],[.72,.73,1,7.6,'k15s']],boats:[.5,.56,13.6]}
const tanker=at(freighter,{L:177,B:22,deck:[[0,9.4],[.12,6.6],[.72,8.6]],funnels:[[.82,5.4,4.6,23]],masts:[[.25,33,'p',0],[.62,32,'p',0]],houses:[[.33,.41,13,6.6,3],[.335,.4,12,9.6,2.8],[.74,.89,14,8.6,3],[.76,.87,11,11.6,2.6]],bridge:[.365,12.4,2],boats:[.76,.81,14.6]})
const tender=at(freighter,{L:114,B:14.5,paint:light,deck:[[0,8.2],[.8,5.8]],funnels:[[.49,4,3.4,20]],masts:[[.3,32,'p',0],[.66,28,'p',0]],houses:[[.27,.73,11,8.2,2.6],[.29,.62,9,10.8,2.6],[.3,.37,8,13.4,2.6]],bridge:[.325,16,1],single:[[.15,8.8,0,'t10'],[.85,6.4,180,'t10']],battery:undefined,boats:[.42,.6,13.6]})
const yacht=at(tender,{L:135,B:13.5,paint:{grey:[.6,.6,.57],hull:[.6,.6,.57],deck:[.34,.25,.15],funnel:[.6,.52,.3]},deck:[[0,8],[.72,5.6]],funnels:[[.41,4,3.2,19],[.51,4,3.2,19]],masts:[[.27,40,'p',0],[.62,38,'p',0],[.8,34,'p',0]],houses:[[.25,.72,9,8,2.6],[.26,.55,7.6,10.6,2.5]],bridge:[.29,13.1,1]})
const gunship=at(tender,{L:104,B:13.5,funnels:[[.45,4,3.2,19],[.55,4,3.2,19]],single:[[.13,8.8,0,'z12'],[.2,11,0,'z12'],[.76,10.8,180,'z12'],[.84,6.4,180,'z12']],houses:[[.17,.8,9,8.2,2.4],[.25,.36,8,10.6,2.6]],bridge:[.3,13.2,1],boats:[.42,.58,11.6]})

// Motor minesweepers, fleet tenders and support ships. Where only the size is known, the layout is that of the type.
const r41={small:1,german:1,L:37.8,B:5.8,paint:{...light,hull:[.2,.213,.218]},deck:[[0,2.6],[.36,1.8]],guns:[],single:[[.13,2.7,0,'f2'],[.72,2.4,180,'f2']],funnels:[[.57,1,.8,4.4]],masts:[[.4,9,'p',0]],houses:[[.24,.66,3.4,1.8,1.5],[.29,.42,2.8,3.2,1.6]],boats:[.6,.68,3]}
const r2=at(r41,{L:27.8,B:4.4,single:[[.7,2.3,180,'f2']],houses:[[.26,.62,2.7,1.8,1.4],[.3,.42,2.2,3,1.4]],funnels:[[.55,.8,.6,3.9]]}),r17=at(r41,{L:37}),r130=at(r41,{L:41.1,single:[[.13,2.7,0,'f37'],[.72,2.4,180,'f2'],[.8,2.3,180,'f2']]}),r218=at(r41,{L:39.4,B:5.7,single:[[.13,2.7,0,'f2'],[.62,3.8,180,'f2'],[.76,2.4,180,'f37']]})
const carrier={battery:undefined,single:[[.09,10.4,0,'t10'],[.9,9.8,180,'t10'],[.47,14.6,0,'f37']]}
const minelayer=at(freighter,{L:106.7,B:13.2,...carrier,deck:[[0,8],[.16,6],[.86,7.4]],funnels:[[.5,3.8,3.2,18.5]],masts:[[.23,27,'p',0],[.76,25,'p',0]],houses:[[.36,.62,10,6,2.6],[.37,.6,8.6,8.6,2.5],[.38,.44,8,11.1,2.5]],bridge:[.4,13.6,1],boats:[.5,.58,11.4],single:[[.08,8.4,0,'t10'],[.91,7.8,180,'t10'],[.57,11.2,180,'f37']]})
const liner30=at(minelayer,{L:129.6,B:15.5,deck:[[0,8.8],[.84,6.4]],funnels:[[.41,4.6,3.4,20.5],[.54,4.6,3.4,20.5]],houses:[[.24,.74,12,8.8,2.6],[.26,.7,10.4,11.4,2.5],[.28,.37,9,13.9,2.5]],bridge:[.31,16.4,1],boats:[.42,.62,14.2],single:[[.1,9.2,0,'k15s'],[.78,9,180,'k15s'],[.9,6.8,180,'k15s']]})
const coaster={small:1,german:1,L:52.1,B:7.05,paint:iron,deck:[[0,4],[.34,2.4]],guns:[],single:[[.14,4.4,0,'t10'],[.86,2.8,180,'f2']],funnels:[[.52,2,1.6,9.4]],masts:[[.33,16,'p',0],[.74,12,'p',0]],houses:[[.26,.38,4.4,4,2.1],[.42,.66,3.8,2.4,2.1]],bridge:[.31,6.1,1],boats:[.54,.62,4.8]}
const tender87=at(tender,{L:87.5,B:13.5,deck:[[0,7.4],[.82,5.2]],funnels:[[.47,3.4,3,16.5]],masts:[[.31,26,'p',0],[.66,22,'p',0]],houses:[[.29,.7,10,7.4,2.5],[.31,.6,8,9.9,2.4]],bridge:[.35,12.4,1],single:[[.14,8,0,'t10'],[.87,5.8,180,'t10']],boats:[.42,.58,11.6]}),tender100=at(tender,{L:99.8,B:12.1})
const depot=at(tender,{L:132.7,B:16,deck:[[0,9],[.84,6.4]],houses:[[.24,.76,12,9,2.6],[.26,.64,10,11.6,2.6],[.28,.36,8.6,14.2,2.6]],bridge:[.31,16.9,1],funnels:[[.48,5,4,22]],masts:[[.27,34,'p',0],[.68,30,'p',0]],single:[[.11,9.6,0,'t10'],[.17,9.6,0,'t10'],[.79,9.6,180,'t10'],[.88,7,180,'t10']],boats:[.42,.6,14.4],cranes:[[.62,1],[.62,-1]]})
const catapultship=at(minelayer,{L:98.3,B:14,houses:[[.3,.5,10,6,2.6],[.31,.48,8.6,8.6,2.5]],bridge:[.33,11.1,1],boats:[.4,.48,11.4],funnels:[[.44,3.6,3,16.5]],single:[],cranes:[[.7,1]]})
const bremse32=at(gunship,{L:103.6,B:9.5,houses:[[.17,.8,6.6,8.2,2.4],[.25,.36,6,10.6,2.6]]}),olav34=at(gunship,{L:97.3,B:11.5,funnels:[[.47,4.4,3.4,18.5]]}),brummer35=at(gunship,{L:112.9,funnels:[[.46,5,3.8,19]]})
const target37=at(schlesien36,{L:137.7,B:21.5,guns:[],battery:undefined,funnels:[[.45,5,4.4,20]],masts:[[.33,36,'p',0],[.62,30,'p',0]],houses:[[.28,.68,13,8.4,2.6]],bridge:[.32,11,1],boats:undefined})

// Ships captured in Norway, the Netherlands, Belgium, France, Greece and Italy: the type with the size of the class, not each ship exactly.
const two=[[.375,2.8,2,11.8],[.49,2.8,2,11.8]],three=[[.35,2,1.6,10.4],[.43,2,1.6,10.4],[.51,2,1.6,10.4]]
const sleipner=at(t1935,{L:74.1,B:7.75,single:[[.14,5.2,0,'t10'],[.85,3.4,180,'f37']],tubes:[.62]}),draug=at(t1923,{L:69.2,B:7.2,deck:[[0,4],[.24,2.6]],single:[[.12,4.4,0,'f37'],[.3,2.8,0,'f37'],[.6,2.8,180,'f37'],[.88,3,180,'f37']],funnels:three,houses:[[.17,.25,3.8,4,2]],bridge:[.22,6.1,1],tubes:[.57,.7]})
const trygg=at(coaster,{L:53,B:5.5,deck:[[0,3],[.26,2.1]],single:[[.12,3.4,0,'t10'],[.86,2.4,180,'f2']],funnels:[[.4,1.8,1.4,7.4],[.52,1.8,1.4,7.4]],masts:[[.3,13,'p',0]],houses:[[.2,.3,3.2,3,2]],bridge:[.24,5,1],boats:[.6,.67,3.2],tubes:[.64,.76]})
const kjell=at(trygg,{L:41.1,B:4.5,deck:[[0,1.8]],single:[[.2,2.2,0,'f37'],[.8,2.2,180,'f2']],funnels:[[.4,1.5,1.2,6],[.52,1.5,1.2,6]],masts:[[.32,10,'p',0]],houses:[[.2,.32,2.6,1.8,1.7]],bridge:undefined,boats:undefined,tubes:[.68]}),hvas=at(kjell,{L:34.9,B:4.4,funnels:[[.44,1.4,1.2,5.6]],tubes:[],single:[[.16,2.2,0,'f37'],[.72,2.2,180,'f37']]})
const pomone=at(t1937,{L:80.7,B:7.96}),orlando=at(t1923,{L:84.9,B:8,funnels:three}),pilo=at(orlando,{L:73,B:7.3,deck:[[0,4.6],[.26,2.8]]}),yugo=at(trygg,{L:58.8,B:5.8}),turbine=at(t1923,{L:94.1,B:9.2,funnels:two})
const ariete=at(t1935,{L:83.15,B:8.6,single:[[.15,5.2,0,'t10'],[.8,3.6,180,'t10'],[.72,5.2,180,'f37']],tubes:[.55,.64]}),ciclone=at(ariete,{L:87.75,B:9.9,single:[[.15,5.2,0,'t10'],[.58,5.2,180,'t10'],[.83,3.6,180,'t10']]})
const dardo=at(z1934,{L:96.15,B:9.75,deck:[[0,6],[.3,3.8]],guns:[[.15,0,6.8,0,'t10'],[.8,0,4.6,180,'t10']],single:[],funnels:[[.43,5.6,3,14]],tubes:[.6]}),soldati=at(dardo,{L:106.7,B:10.2}),usodimare=at(z1934,{L:110.4,B:11.2,guns:[[.13,0,7.2,0,'t10'],[.78,0,6.8,180,'t10'],[.87,0,4.8,180,'t10']],single:[]})
const beograd=at(z1934,{L:98,B:9.4,single:z1934.single.map(([f,h,d])=>[f,h,d,'t10']).filter((_,i)=>i!==2)}),dubrovnik=at(beograd,{L:113.2,B:10.7}),callenburg=at(z1934,{L:106.7,B:10.3}),galen=at(beograd,{L:98.1,B:9.5}),hermes=at(z1934,{L:101.6,B:10,single:z1934.single.filter((_,i)=>i!==2)}),bourrasque=at(galen,{L:105.8,B:9.6,funnels:three.map(([f,l,w])=>[f+.02,l+1.2,w+.8,14.5])}),hardi=at(z1934,{L:118.8,B:11.7}),storjager=at(beograd,{L:100,B:10.6,funnels:[[.44,4.6,2.8,14.5]]}),fier=at(beograd,{L:93.2,B:9.28,funnels:[[.44,4.4,2.6,13.5]]})
const banana=at(minelayer,{L:95,B:13.9}),aviso=at(f1935,{L:78.3,B:8.6}),gladiateur=at(minelayer,{L:113,B:12.7,funnels:[[.42,4,3.2,18.5]]}),yacht98=at(yacht,{L:83.1,B:10.7,clipper:5,boats:[.5,.6,11],funnels:[[.45,3.2,2.6,18]],masts:[[.28,28,'p',0],[.66,26,'p',0]],houses:[[.27,.7,7,8,2.4]],bridge:[.31,10.4,1]})
const kboat=at(tender,{L:78,B:10.2,deck:[[0,6],[.8,4.2]],funnels:[[.48,3,2.6,14]],masts:[[.33,24,'p',0]],houses:[[.24,.72,7.6,6,2.4],[.26,.4,6.6,8.4,2.4]],bridge:[.31,10.8,1],single:[[.12,6.4,0,'z12'],[.19,8.4,0,'z12'],[.78,8.4,180,'z12'],[.87,4.6,180,'z12']],boats:[.46,.58,9.8]}),lorelei=at(f1935,{L:98.5,B:10.5}),flower=at(coaster,{L:62,B:10,deck:[[0,5],[.36,3]],funnels:[[.47,2.6,2.4,12]],houses:[[.24,.38,6,5,2.3],[.42,.66,5,3,2.3]],bridge:[.31,7.3,1],single:[[.15,5.4,0,'t10'],[.7,5.4,180,'f37']]})
const gazelle99=at(emden25,{L:105,B:12.2,deck:[[0,7.4],[.24,5]],single:[[.12,7.8,0,'t10'],[.86,5.4,180,'t10']],battery:[[.34,.62,2,5.4,'t10']],funnels:[[.4,3.6,2.8,17],[.51,3.6,2.8,17]],masts:[[.32,30,'p',0],[.64,26,'p',0]],houses:[[.22,.68,6,5,2.6],[.23,.31,6,7.6,2.5]],bridge:[.27,10.2,1],tubes:[]})
const support={r41,r2,r17,r130,r218,minelayer,liner30,coaster,tender87,tender100,depot,catapultship,bremse32,olav34,brummer35,target37}
const captured={sleipner,draug,trygg,kjell,hvas,pomone,orlando,pilo,yugo,turbine,ariete,ciclone,dardo,soldati,usodimare,beograd,dubrovnik,callenburg,galen,hermes,bourrasque,hardi,storjager,fier,banana,aviso,gladiateur,yacht98,kboat,lorelei,flower,gazelle99}
const seydlitz39={...eugen,B:21.8}
export const kriegsmarine={scharnhorst39,gneisenau38,tirpitz41,hipper39,seydlitz39,schlesien36,koenigsberg29,leipzig31,nuernberg35,emden25,zeppelin38,z1934,z1936,z1936a,z1936b,t1923,t1924,t1935,t1937,t1939,f1935,m1935,m1940,m1943,s1940,s1939,s1933,s1931,freighter,tanker,tender,yacht,gunship,...support,...captured,...boats}
/** Models of which only the size is that of the class, see `typical` in shipRegister.js. */
export const approximate=new Set(['freighter','tanker','tender','yacht',...Object.keys(support),...Object.keys(captured)])
export const kriegsmarineGuns={k28:[12,10.8,3.4,3,12,.36,145],k28d:[9.6,8,3,2,7.6,.36,140],k15r:[7.4,6.6,2.7,3,6.6,.19,145],k15s:[2.6,2.6,2.4,1,5.6,.2,120],z12:[3.4,3,2.3,1,4.4,.14,150],z15:[3.8,3.2,2.4,1,5.4,.17,150],z15t:[6,5,2.6,2,5.6,.17,140],t10:[2.6,2.4,2.1,1,3.6,.12,150],f37:[1.2,1.2,1,2,1.8,.05,150],f2:[.8,.8,.8,1,1.3,.04,150]}
