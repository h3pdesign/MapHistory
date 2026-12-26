// Ships of the German navy, 1935 to 1945, for the ships register. Fields as in steelClasses.js. Lengths and beams are those in data/kriegsmarine.txt;
// the order of guns, funnels and masts follows published layouts. The superstructures are simplified and all paint is plain grey.
import {tirpitzCranes,atlantic} from './atlanticClasses.js'
const at=(base,more)=>({...base,...more})
const pairs=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])
const mix=(a,b,k)=>a+(b-a)*k
const fleet={grey:[.15,.163,.17],hull:[.1,.112,.12],deck:[.27,.2,.125]},light={grey:[.2,.213,.218],hull:[.125,.137,.143],deck:[.27,.2,.125]},iron={grey:[.175,.187,.192],hull:[.105,.116,.123],deck:[.09,.095,.096]},white={grey:[.33,.34,.335],hull:[.3,.31,.305],deck:[.09,.095,.1]}

// Battleships and cruisers
const scharnhorst39={L:234.9,B:30,german:1,paint:fleet,deck:[[0,9.4],[.84,7]],guns:[[.205,0,10.4,0,'k28'],[.285,0,13.8,0,'k28'],[.785,0,10.2,180,'k28'],...pairs([.4,.6],11.6,10.4,'k15t'),...pairs([.36,.46,.66],10.6,12.8,'k10')],
  funnels:[[.485,7.6,6.4,30]],masts:[[.405,45,'p',0],[.6,44,'p',0]],houses:[[.33,.71,20,9.4,3],[.335,.44,14,12.4,3],[.35,.43,11,15.4,3],[.365,.42,8.6,18.4,6],[.375,.41,7.2,24.4,5.4],[.37,.415,9.2,29.8,2.4],[.545,.7,12,12.4,3],[.63,.69,8.4,15.4,3.6]],boats:[.44,.57,15.6],cranes:[[.52,1],[.52,-1]]}
const tirpitz41=at(atlantic.bismarck41,{paint:{...light,roof:[.17,.18,.185]},struts:tirpitzCranes}),hipper39=at(atlantic.eugen41,{L:205.9,B:21.3,paint:light})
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

// U-boats on the surface. deck is the height of the upper deck above the water, deep the draught, tower [place, length, width, height],
// gun [place, length of the barrel], flak places of the light guns behind the tower, sleek for the smooth boats of 1944.
const grey=[.145,.155,.16],below=[.07,.074,.078],black=[.03,.032,.034]
function submarine(kit,c,detail){
  const {using,box,tube,face,spar,line,vertex,index,prism}=kit,{L,B,deep,high}=c,n=[20,40,80][detail],around=[8,16,28][detail],X=f=>(.5-f)*L
  const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
  // Skins given by a place for u along the ship and v around her
  function skin(nu,nv,place){
    const e=.003,first=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,a=place(Math.min(1,u+e),v),b=place(Math.max(0,u-e),v),p=place(u,Math.min(1,v+e)),q=place(u,Math.max(0,v-e)),s=a.map((w,k)=>w-b[k]),t=p.map((w,k)=>w-q[k])
      const m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...m)||1
      const o=place(u,v);first.push(vertex(o,m.map(w=>w/l),[o[0],o[1]]))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;index.push(first[a],first[b],first[a+1],first[a+1],first[b],first[b+1])}
  }
  const wide=u=>Math.max(.02,Math.min(1,(u/.3))**.62*(1-smooth(.62,1,u)**1.25*.985)),tall=u=>Math.max(.06,Math.min(1,.42+(u/.24)**.8*.58)*(1-smooth(.68,1,u)*.86))
  const middle=(high-deep)/2-.35,half=(deep+high)/2-.15
  const body=(u,v)=>{const a=v*2*Math.PI,s=Math.sin(a),k=Math.cos(a),fat=1-.24*smooth(.1,1,Math.abs(k));return [X(u*.985+.004),middle+(u>.7?(u-.7)*1.6:0)+half*tall(u)*k*.93,B/2*wide(u)*s*(c.sleek?1:fat)]}
  // Two colours: grey above the water, dark below
  for(const [from,to,colour] of [[.0,.27,grey],[.73,1,grey],[.27,.73,below]])using({kind:0,colour},()=>skin(n,Math.max(3,Math.round(around*(to-from))),(u,v)=>body(u,from+(to-from)*v)))
  // The free-flooding casing with the wooden or steel deck on it
  const ends=[.004,.93],dw=u=>B*(c.sleek?.3:.27)*Math.min(1,(u/.16)**.6)*(1-smooth(.55,1,u)*.86),up=u=>high+(c.sleek?.25:.75)*Math.max(0,1-u/.3)**2-.35*smooth(.7,1,u)
  const edge=(u,s)=>[X(mix(...ends,u)),up(u),s*dw(u)/1.0]
  using({kind:0,colour:grey},()=>{for(const s of [1,-1])skin(n,2,(u,v)=>{const t=edge(u,s);return [t[0],mix(up(u),middle+half*tall(u)*.35,v),t[2]*(1+.45*v)]})})
  using({kind:2,colour:c.sleek?[.2,.21,.215]:[.16,.14,.11]},()=>{for(let i=0;i<n;i++){const a=edge(i/n,1),b=edge((i+1)/n,1);face([a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]]],null,[0,1,0])}})
  if(detail)using({colour:black},()=>{ // flooding slots
    for(const s of [1,-1])for(let u=.08;u<.9;u+=detail>1?.012:.03){const a=edge(u,s),b=edge(u+.006,s);face([[a[0],a[1]-.38,a[2]*1.03+s*.03],[b[0],b[1]-.38,b[2]*1.03+s*.03],[b[0],b[1]-.58,b[2]*1.06+s*.04],[a[0],a[1]-.58,a[2]*1.06+s*.04]],null,[0,0,s])}
    if(!c.sleek){for(const f of [.16,.27,.62,.72])box(X(f),up(f)-.02,0,.9,.1,.8,.2)}
  })
  // Rudders, hydroplanes, screws and the keel
  using({kind:0,colour:below},()=>{
    const y=middle+.3,stern=X(.93)
    for(const s of [1,-1]){
      spar([X(.86),y-.4,s*B*.13],[stern-.5,y-.5,s*B*.17],.13);prism([[stern+1,s*.2],[stern+1,s*B*.36],[stern-1,s*B*.36],[stern-1,s*.2]],[[stern+1,s*.2],[stern+1,s*B*.36],[stern-1,s*B*.36],[stern-1,s*.2]],y-.05,y+.12)
      prism([[X(.09)+.9,s*.3],[X(.09)+.7,s*B*.42],[X(.09)-.7,s*B*.42],[X(.09)-.9,s*.3]],[[X(.09)+.9,s*.3],[X(.09)+.7,s*B*.42],[X(.09)-.7,s*B*.42],[X(.09)-.9,s*.3]],middle-.05,middle+.12)
      box(stern-1.6,y-half*.62,c.one?0:s*B*.13,1.7,half*1.1,.16)
      using({colour:[.42,.31,.12]},()=>{for(let k=0;k<3;k++){const a=k/3*2*Math.PI+.4,r=c.one?1.1:.75,z=c.one?0:s*B*.17,x=stern-.55,py=y-.5;face([[x,py,z],[x+.16,py+Math.cos(a-.28)*r,z+Math.sin(a-.28)*r],[x-.1,py+Math.cos(a+.28)*r,z+Math.sin(a+.28)*r]],null,[1,0,0])}})
    }
    if(!c.sleek)box(X(.45),-deep,0,L*.62,.5,B*.12,.1)
  })
  // Tower
  const [f,l,w,h]=c.tower,x=X(f),y=up(f)-.1
  using({kind:0,colour:grey},()=>{
    if(c.sleek){
      const shape=(k,by)=>[[x+l*.5*k+by,0],[x+l*.36*k+by,w*.42],[x,w*.5],[x-l*.4*k,w*.34],[x-l*.5*k,0],[x-l*.4*k,-w*.34],[x,-w*.5],[x+l*.36*k+by,-w*.42]]
      prism(shape(1,0),shape(.93,-.2),y,y+h)
      using({colour:black},()=>{tube(x+l*.12,0,.5,.45,y+h,y+h+.03,{n:12});for(const s of [1,-1])for(let k=0;k<(c.flak?5:2);k++)face([[x+l*(.2-k*.11),y+h*.72,s*(w*.5+.02)],[x+l*(.15-k*.11),y+h*.72,s*(w*.5+.02)],[x+l*(.15-k*.11),y+h*.6,s*(w*.5+.03)],[x+l*(.2-k*.11),y+h*.6,s*(w*.5+.03)]],null,[0,0,s])})
      if(c.flak)for(const s of [.4,-.42]){tube(x+l*s,0,.95,.85,y+h-.5,y+h+.5,{n:16});if(detail)for(const z of [.18,-.18])spar([x+l*s,y+h+.35,z],[x+l*s+Math.sign(s)*2,y+h+.6,z],.05)}
    }else{
      tube(x,0,l*.5,w*.5,y,y+h,{lid:false});using({colour:black},()=>tube(x,0,l*.46,w*.44,y,y+h-1.05))
      if(detail)tube(x,0,l*.5+.1,w*.5+.1,y+h*.5,y+h*.5+.12,{lid:false}) // spray deflector
      // The platform behind the bridge with rails and light guns
      const back=x-l*.5-c.garden*.5+.4
      if(c.garden){
        box(back,y+h-1.35,0,c.garden+.6,.12,w*.94,.5,{lidKind:2});for(const s of [-.3,.3])spar([back+c.garden*s,up(.55)-.2,0],[back+c.garden*s,y+h-1.3,0],.12)
        if(detail)for(const top of [.45,.9])for(const s of [1,-1]){const e=back-c.garden*.5-.2,z=w*.46;line([x-l*.3,y+h-1.3+top,s*z],[e+.5,y+h-1.3+top,s*z],grey);line([e+.5,y+h-1.3+top,s*z],[e,y+h-1.3+top,0],grey);for(let k=0;k<5;k++){const q=mix(x-l*.4,e+.5,k/4);line([q,y+h-1.3,s*z],[q,y+h-.4,s*z],grey)}}
        using({colour:black},()=>{tube(back-.2,0,.16,.2,y+h-1.25,y+h-.35,{n:8});spar([back+.4,y+h-.35,0],[back-1.7,y+h-.05,0],.06)})
      }
    }
    // Periscopes, their housings and the direction finder
    using({colour:[.2,.21,.215]},()=>{spar([x+.35,y+h-1,0],[x+.35,y+h+1.7,0],.1);if(!c.one)spar([x-.55,y+h-1,0],[x-.55,y+h+1,0],.12);spar([x+.35,y+h+1.7,0],[x+.55,y+h+1.7,0],.1)})
    if(detail&&!c.sleek)for(let k=0;k<12;k++){const a=k/12*2*Math.PI,b=(k+1)/12*2*Math.PI,ry=y+h+.55;spar([x+.95+.0,ry+.3*Math.cos(a),w*.3+.3*Math.sin(a)],[x+.95,ry+.3*Math.cos(b),w*.3+.3*Math.sin(b)],.025,.025,4)}
  })
  // Deck gun on its pedestal
  if(c.gun){const [g,reach]=c.gun,gx=X(g),gy=up(g);using({kind:0,colour:[.17,.18,.185]},()=>{tube(gx,0,.45,.45,gy,gy+.95,{n:12});box(gx-.1,gy+.9,0,1.3,.5,.62,.15);spar([gx+.3,gy+1.25,0],[gx+reach,gy+1.45,0],.13,.09);spar([gx-.8,gy+1.2,0],[gx+.3,gy+1.25,0],.16);if(detail)for(const s of [1,-1])spar([gx-.2,gy+1.05,s*.45],[gx-1,gy+.85,s*.62],.05)})}
  // Jumping wires from bow and stern to the tower, rails
  if(detail){
    if(!c.sleek){line([X(.02),up(0)+.2,0],[x+l*.3,y+h+.3,0]);for(const s of [1,-1])line([x-l*.3,y+h,s*w*.4],[X(.9),up(.9)+.2,0])}
    using({colour:black},()=>{const p=X(.03);for(const s of [1,-1]){spar([X(.12),up(.12)+.02,s*.9],[X(.12),up(.12)+.35,s*.9],.09);spar([p,up(.03)+.02,0],[p,up(.03)+.4,0],.08)}})
    using({kind:0,colour:grey},()=>spar([X(.925),up(.92),0],[X(.925),up(.92)+1.9,0],.04))
  }
}
const boat=(L,B,deep,high,tower,more)=>{
  const c={draw:submarine,small:1,L,B,deep,high,tower,garden:0,deck:[[0,high]],mounts:[],...more},x=(.5-tower[0])*L,top=high+tower[3]
  return {...c,points:{height:top+2,deck:high,small:true,german:true,low:true,masts:[[x,top+1.6],[x-1,top+1],[x-1,top+1]],ensign:[x-tower[1]*.5-(c.garden||.3),top+.5],staff:[-.425*L,high+1.9],jack:[[x,top],[x,top]],funnels:[]}}
}
const boats={
  uia:boat(72.4,6.2,4.3,1.6,[.46,4.6,2,3.2],{garden:2.6,gun:[.36,4.4]}),
  uii:boat(40.9,4.1,3.8,1.3,[.45,3.2,1.6,2.7],{}),uiib:boat(42.7,4.1,3.9,1.3,[.45,3.2,1.6,2.7],{}),uiic:boat(43.9,4.1,3.8,1.3,[.45,3.2,1.6,2.7],{}),uiid:boat(44,4.9,3.9,1.3,[.45,3.2,1.6,2.7],{}),
  uviia:boat(64.5,5.9,4.4,1.6,[.46,4,1.9,3.1],{garden:2.2,gun:[.36,4]}),uviib:boat(66.5,6.2,4.7,1.6,[.46,4,1.9,3.1],{garden:2.2,gun:[.36,4]}),uviic:boat(67.1,6.2,4.7,1.6,[.46,4,1.9,3.1],{garden:2.6,gun:[.36,4]}),uviic41:boat(67.1,6.2,4.7,1.6,[.46,4,1.9,3.1],{garden:4.6}),
  uviid:boat(76.9,6.4,5,1.6,[.43,4,1.9,3.1],{garden:2.6,gun:[.34,4]}),uviif:boat(77.6,7.3,4.9,1.6,[.43,4,1.9,3.1],{garden:3.4}),
  uix:boat(76.6,6.5,4.7,1.8,[.46,4.6,2.1,3.2],{garden:3.2,gun:[.365,5]}),uixb:boat(76.5,6.8,4.7,1.8,[.46,4.6,2.1,3.2],{garden:3.2,gun:[.365,5]}),uixc:boat(76.8,6.8,4.7,1.8,[.46,4.6,2.1,3.2],{garden:3.2,gun:[.365,5]}),uixc40:boat(76.8,6.9,4.7,1.8,[.46,4.6,2.1,3.2],{garden:4.4,gun:[.365,5]}),
  uixd:boat(87.6,7.5,5.4,1.9,[.46,4.8,2.2,3.3],{garden:4.6,gun:[.37,5]}),uxb:boat(89.8,9.2,4.7,1.9,[.46,4.8,2.3,3.3],{garden:3.6,gun:[.36,5]}),uxiv:boat(67.1,9.4,6.5,1.7,[.45,4.4,2.2,3.2],{garden:3.2}),
  uxvii:boat(39,4.5,4.3,.9,[.42,3.6,1.5,2.1],{sleek:1,one:1}),uxviib:boat(41.5,4.5,4.3,.9,[.42,3.6,1.5,2.1],{sleek:1,one:1}),
  uxxi:boat(76.7,8,6.3,1.4,[.44,13.4,2.7,3.2],{sleek:1,flak:1}),uxxiii:boat(34.7,3,3.7,.7,[.42,4.2,1.3,2],{sleek:1,one:1})
}
export const kriegsmarine={scharnhorst39,tirpitz41,hipper39,schlesien36,koenigsberg29,leipzig31,nuernberg35,emden25,zeppelin38,z1934,z1936,z1936a,z1936b,t1923,t1924,t1935,t1937,t1939,f1935,m1935,m1940,m1943,s1940,s1939,s1933,s1931,freighter,tanker,tender,yacht,gunship,...support,...captured,...boats}
/** Models of which only the size is that of the class, see `typical` in shipRegister.js. */
export const approximate=new Set(['freighter','tanker','tender','yacht',...Object.keys(support),...Object.keys(captured)])
export const kriegsmarineGuns={k28:[12,10.8,3.4,3,12,.36,145],k28d:[9.6,8,3,2,7.6,.36,140],k15r:[7.4,6.6,2.7,3,6.6,.19,145],k15s:[2.6,2.6,2.4,1,5.6,.2,120],z12:[3.4,3,2.3,1,4.4,.14,150],z15:[3.8,3.2,2.4,1,5.4,.17,150],z15t:[6,5,2.6,2,5.6,.17,140],t10:[2.6,2.4,2.1,1,3.6,.12,150],f37:[1.2,1.2,1,2,1.8,.05,150],f2:[.8,.8,.8,1,1.3,.04,150]}
