import {deutschland,germanGuns,scheer,spee} from './panzerschiffe.js'
// Warships before and after 1916, in the form of steelClasses.js. Further fields:
// paint {grey, hull, funnel, deck, band [from, to, colour]}. Mast kind r carries yards and furled sails. Gun type cm is a small port in a wooden or iron side.
// A fifth number of a funnel, bridge or mast shifts it to starboard. flight: the deck of a carrier, see steelShip.js.
const at=(base,own)=>({...base,...own})
/** The true line of a small ship's deck and the floors of her guns, given in metres above the water, for a class whose heights are written over flat decks.
 *  fore and aft: [place, height of the deck] before and behind the break. guns: [place, floor or 0 for the deck, bearing, type]. */
export function trim(base,fore,aft,guns,more={}){
  const c={...base,...more},[[,a],[to,b]=[2]]=c.deck,sheer=[...fore.map(([f,h])=>[f,h-a]),...aft.map(([f,h],i)=>[i?f:to+.0001,h-b])],at=f=>{const i=Math.max(1,sheer.findIndex(p=>p[0]>=f)),[p,u]=sheer[i-1],[q,v]=sheer[i];return u+(v-u)*(f-p)/(q-p)}
  return {...c,sheer,...guns&&{guns:[],single:guns.map(([f,y,dir,type])=>[f,Math.round(100*(y?y-at(f):f>=to?b:a))/100+(y?0:.05),dir,type])}}
}
const pair=(places,off,high,type)=>places.flatMap(f=>[[f,-off,high,f<.5?0:180,type],[f,off,high,f<.5?0:180,type]])

// Tsushima 1905. The Japanese ships were dark grey, the Russian ones black with yellow funnels.
const japan={grey:[.135,.15,.155],hull:[.115,.13,.135]},russia={grey:[.07,.072,.075],hull:[.03,.031,.033],funnel:[.5,.3,.055]}
const mikasa={L:131.7,B:23.2,paint:japan,deck:[[0,7.6]],ram:1,guns:[[.215,0,8.6,0,'g30'],[.785,0,8.6,180,'g30']],funnels:[[.42,5,3.8,24],[.525,5,3.8,24]],masts:[[.315,42,'p',22],[.665,42,'p',22]],
  houses:[[.285,.7,10,7.6,2.7],[.29,.35,9,10.3,2.6]],bridge:[.305,12.9,1],battery:[[.34,.66,5,3.6,'c6'],[.36,.64,2,7.8,'s6'],[.4,.6,4,10.4,'q3']],boats:[.38,.62,11.6],nets:1}
const shikishima=at(mikasa,{L:133.5,B:23,funnels:[[.395,4,3.6,24],[.472,4,3.6,24],[.549,4,3.6,24]]})
const fuji=at(mikasa,{L:125.5,B:22.3,deck:[[0,7.2]],funnels:[[.43,4.4,3.8,23],[.53,4.4,3.8,23]],battery:[[.36,.64,2,3.6,'c6'],[.35,.65,3,7.4,'s6'],[.4,.6,4,10.4,'q3']]})
const nisshin={L:111.7,B:18.7,paint:japan,deck:[[0,7]],ram:1,guns:[[.2,0,8.2,0,'n2'],[.8,0,8.2,180,'n2']],funnels:[[.36,4.4,3.8,20],[.64,4.4,3.8,20]],masts:[[.5,40,'p',23]],houses:[[.28,.72,8,7,2.6],[.28,.33,7,9.6,2.6]],bridge:[.3,12.2,1],
  battery:[[.34,.66,5,3.4,'c6'],[.35,.65,2,7.2,'s6'],[.42,.58,3,9.8,'q3']],boats:[.42,.58,11],nets:0}
const kasuga=at(nisshin,{guns:[[.2,0,8.2,0,'n1'],nisshin.guns[1]]})
const asama={L:134.7,B:20.5,paint:japan,deck:[[0,7.2]],ram:1,guns:[[.2,0,8.2,0,'n2'],[.8,0,8.2,180,'n2']],funnels:[[.4,5,3.8,23],[.515,5,3.8,23]],masts:[[.3,42,'p',23],[.68,42,'p',23]],houses:[[.27,.72,8.4,7.2,2.6],[.275,.33,7.4,9.8,2.6]],bridge:[.29,12.4,1],
  battery:[[.3,.7,5,3.5,'c6'],[.37,.63,2,7.4,'s6'],[.38,.62,4,9.9,'q3']],boats:[.36,.62,11.2],nets:1}
const izumo=at(asama,{L:132.3,B:20.9,funnels:[[.385,3.8,3.4,23],[.46,3.8,3.4,23],[.535,3.8,3.4,23]]})
const yakumo=at(asama,{L:132.3,B:19.6,funnels:[[.37,3.8,3.4,22.5],[.46,3.8,3.4,22.5],[.55,3.8,3.4,22.5]],battery:[[.33,.67,4,3.5,'c6'],[.38,.62,2,7.4,'s6'],[.38,.62,4,9.9,'q3']]})
const azuma=at(yakumo,{L:137.9,B:18.1,funnels:[[.33,3.8,3.4,22],[.41,3.8,3.4,22],[.58,3.8,3.4,22]],masts:[[.27,40,'p',22],[.71,40,'p',22]],guns:[[.18,0,8.2,0,'n2'],[.82,0,8.2,180,'n2']],houses:[[.24,.74,8,7.2,2.6],[.245,.29,7,9.8,2.6]],bridge:[.255,12.4,1]})
const chitose={L:115.3,B:14.9,paint:japan,deck:[[0,6.8],[.23,4.6],[.78,6.6]],guns:[[.16,0,7.2,0,'n1'],[.84,0,7,180,'n1']],funnels:[[.41,4.2,3,19],[.53,4.2,3,19]],masts:[[.27,34,'p',19],[.7,34,'p',19]],houses:[[.23,.29,6.4,6.8,2.4]],bridge:[.255,9.2,1],
  battery:[[.3,.7,5,4.8,'q4']],boats:[.36,.6,7.4]}
const naniwa=at(chitose,{L:97.5,B:14.1,guns:[[.17,0,6.8,0,'n1'],[.83,0,6.6,180,'n1']],funnels:[[.45,4.2,3,16]],masts:[[.29,29,'p',16],[.71,29,'p',16]],battery:[[.32,.68,3,4.8,'s6']]})
const niitaka=at(chitose,{L:103.4,B:13.4,guns:[],single:[[.12,7,0,'s6'],[.88,6.8,180,'s6']],funnels:[[.4,3,2.6,18],[.485,3,2.6,18],[.57,3,2.6,18]],battery:[[.3,.7,2,4.8,'s6'],[.4,.6,4,4.8,'q3']]})
const destroyer={L:69,B:6.3,paint:japan,deck:[[0,3.9],[.2,2.3]],guns:[],funnels:[[.32,2,1.7,7.6],[.39,2,1.7,7.6],[.52,2,1.7,7.6],[.59,2,1.7,7.6]],masts:[[.24,14,'p',0]],bridge:[.19,3.9,1],battery:[[.3,.6,2,2.5,'q3']],single:[[.17,6.4,0,'q3'],[.88,2.6,180,'q3']],tubes:[.7,.8],small:1}
const borodino={L:121,B:23.2,paint:russia,deck:[[0,9.4],[.76,7]],ram:1,guns:[[.2,0,10.6,0,'g30'],[.79,0,8.2,180,'g30'],...pair([.32,.665],9.4,8.6,'n6'),[.5,-10,8.6,0,'n6'],[.5,10,8.6,0,'n6']],funnels:[[.42,4.2,4.4,26],[.55,4.2,4.4,26]],masts:[[.33,42,'h',23],[.68,40,'p',20]],
  houses:[[.28,.72,11,9.4,3],[.285,.37,9.4,12.4,2.8]],bridge:[.305,15.2,1],battery:[[.1,.14,2,5.2,'q3'],[.36,.64,6,5,'q3'],[.38,.62,4,12.4,'q3']],boats:[.4,.6,13.8],nets:0}
const oslyabya={L:132.4,B:21.8,paint:russia,deck:[[0,10.2],[.74,7.6]],ram:1,guns:[[.2,0,11.4,0,'n2'],[.8,0,8.8,180,'n2']],funnels:[[.38,3.8,3.4,26],[.46,3.8,3.4,26],[.54,3.8,3.4,26]],masts:[[.3,44,'h',24],[.68,42,'p',22]],houses:[[.27,.7,10,10.2,2.8],[.275,.35,9,13,2.6]],bridge:[.29,15.6,1],
  battery:[[.3,.7,5,5.8,'c6'],[.38,.62,4,10.4,'q3']],boats:[.38,.6,14.4]}
const sissoi={L:107.2,B:20.7,paint:russia,deck:[[0,6.4],[.24,7.6],[.76,6.2]],ram:1,guns:[[.17,0,7.6,0,'g30'],[.83,0,7.4,180,'g30']],funnels:[[.4,4.2,3.8,23],[.58,4.2,3.8,23]],masts:[[.3,36,'h',20],[.69,34,'p',18]],houses:[[.28,.72,9,7.6,2.6],[.285,.34,8,10.2,2.4]],bridge:[.3,12.6,1],
  battery:[[.38,.62,3,3.8,'c6'],[.36,.64,4,8,'q3']],boats:[.42,.56,10.8]}
const navarin={L:109,B:20.4,paint:russia,deck:[[0,4.4],[.26,7.4],[.74,4.4]],ram:1,guns:[[.18,0,5.4,0,'g30'],[.82,0,5.4,180,'g30']],funnels:[[.41,3.2,3.2,22,-3.6],[.41,3.2,3.2,22,3.6],[.55,3.2,3.2,22,-3.6],[.55,3.2,3.2,22,3.6]],masts:[[.31,34,'h',19],[.68,32,'p',17]],houses:[[.29,.7,9,7.4,2.6]],bridge:[.3,10,1],
  battery:[[.33,.67,4,3.8,'c6'],[.36,.64,3,7.6,'q3']],boats:[.44,.52,10.6]}
const nakhimov={L:103.3,B:18.6,paint:russia,deck:[[0,7.6]],ram:1,guns:[[.17,0,8.4,0,'n2'],[.45,-7.8,8,0,'n2'],[.45,7.8,8,0,'n2'],[.83,0,8.4,180,'n2']],funnels:[[.52,6.4,3.6,21]],masts:[[.3,40,'r',21],[.72,40,'r',21]],houses:[[.32,.4,7,7.6,2.4]],bridge:[.36,10,1],battery:[[.27,.73,5,3.6,'c6']],boats:[.56,.66,9.6]}
const nikolai={L:105.6,B:20.4,paint:russia,deck:[[0,5],[.27,8]],ram:1,guns:[[.18,0,6,0,'g30']],funnels:[[.42,4.4,3.6,22],[.53,4.4,3.6,22]],masts:[[.33,37,'p',20],[.72,35,'p',18]],houses:[[.31,.62,8,8,2.6]],bridge:[.32,10.6,1],battery:[[.3,.72,3,3.8,'c6'],[.5,.6,2,3.8,'c6'],[.35,.75,4,8.2,'q3']],boats:[.42,.6,11]}
const ushakov={L:86.5,B:15.9,paint:russia,deck:[[0,4.4]],ram:1,guns:[[.21,0,5.4,0,'n2'],[.79,0,5.4,180,'n2']],funnels:[[.45,3.6,3.2,18],[.56,3.6,3.2,18]],masts:[[.36,29,'h',16]],houses:[[.31,.69,7.4,4.4,3]],bridge:[.33,7.4,2],battery:[[.36,.64,2,4.8,'q4'],[.4,.6,3,7.5,'q3']],boats:[.44,.6,8.4]}
const apraxin=at(ushakov,{guns:[ushakov.guns[0],[.79,0,5.4,180,'n1']]})
const oleg={L:134,B:16.6,paint:russia,deck:[[0,7.4],[.76,5.2]],guns:[[.18,0,8.6,0,'n6'],[.81,0,6.4,180,'n6']],funnels:[[.39,3.4,2.8,22],[.47,3.4,2.8,22],[.55,3.4,2.8,22]],masts:[[.29,38,'p',20],[.68,38,'p',20]],houses:[[.24,.31,7,7.4,2.6],[.68,.74,6,7.4,2.4]],bridge:[.27,10,1],battery:[[.34,.66,4,4.4,'c6'],[.36,.64,4,7.6,'q3']],boats:[.36,.6,9.6]}
const aurora={L:126.8,B:16.8,paint:russia,deck:[[0,7.8],[.8,5.6]],guns:[],single:[[.13,8,0,'s6'],[.85,5.8,180,'s6']],funnels:[[.4,3.4,3,23],[.485,3.4,3,23],[.57,3.4,3,23]],masts:[[.28,40,'p',20],[.5,42,'p',0],[.7,40,'p',20]],houses:[[.24,.3,7,7.8,2.6]],bridge:[.265,10.4,1],battery:[[.3,.72,3,5,'c6'],[.34,.68,5,8,'q3']],boats:[.36,.62,10.2]}
const donskoi={L:93.4,B:17.7,paint:russia,deck:[[0,6.8]],ram:1,guns:[],single:[[.12,7,0,'s6'],[.88,7,180,'s6']],funnels:[[.44,3.8,3,19],[.53,3.8,3,19]],masts:[[.26,38,'p',19],[.62,38,'p',19],[.82,32,'p',0]],houses:[[.3,.38,6,6.8,2.4]],bridge:[.34,9.2,1],battery:[[.28,.74,5,3.4,'c6']],boats:[.42,.58,8.8]}
const monomakh=at(donskoi,{L:90.2,B:15.8,funnels:[[.48,4.4,3,18]]})
const izumrud={L:110.9,B:12.2,paint:russia,deck:[[0,6.6],[.24,4],[.86,5.4]],guns:[],single:[[.13,6.8,0,'q4'],[.9,5.6,180,'q4']],funnels:[[.33,3,2.6,17],[.44,3,2.6,17],[.55,3,2.6,17]],masts:[[.26,32,'p',0],[.5,34,'p',0],[.68,30,'p',0]],houses:[[.19,.25,5,6.6,2.4]],bridge:[.22,9,1],battery:[[.32,.7,3,4.2,'q4']],boats:[.36,.58,6.4]}
const svetlana={L:101,B:13,paint:russia,deck:[[0,7],[.84,5]],guns:[],single:[[.11,7.2,0,'s6'],[.9,5.2,180,'s6']],funnels:[[.4,3,2.6,19],[.49,3,2.6,19],[.58,3,2.6,19]],masts:[[.26,36,'p',0],[.7,36,'p',0]],houses:[[.24,.34,6,7,2.4]],bridge:[.27,9.4,1],battery:[[.34,.66,2,4.4,'c6'],[.36,.66,4,7.2,'q3']],boats:[.36,.62,9]}
const steamer={L:145,B:16.8,paint:{...russia,grey:[.3,.28,.22]},deck:[[0,9.4],[.18,7.6],[.86,9.2]],guns:[],single:[[.08,9.6,0,'q4'],[.93,9.4,180,'q4']],funnels:[[.42,4.4,3.6,25],[.55,4.4,3.6,25]],masts:[[.2,42,'p',0],[.75,42,'p',0]],houses:[[.28,.68,12,7.6,2.8],[.3,.62,10,10.4,2.6]],bridge:[.31,13,1],boats:[.36,.62,13.2]}

// Wood and iron, 1864 and 1866: steam and sail, guns behind ports along the side. old leaves out scuttles and wireless.
const white=[.6,.58,.5],rig=(L,high,...at)=>at.map(([f,k])=>[f,high*k,'r',high*k*.45])
const frigate={old:1,L:64,B:13.2,paint:{hull:[.02,.02,.022],grey:[.05,.05,.052],band:[4.1,5.9,white],deck:[.36,.27,.16]},deck:[[0,8]],guns:[],funnels:[[.4,2,2,13]],masts:rig(64,46,[.2,.92],[.5,1],[.8,.8]),
  battery:[[.13,.87,13,4.1,'cm'],[.16,.34,4,8.1,'q3'],[.6,.84,5,8.1,'q3']],boats:[.43,.72,9.4]}
const jylland=at(frigate,{L:64.2,B:13.2,funnels:[[.42,2.1,2.1,14]]})
const juel=at(frigate,{L:58.6,B:13,funnels:[[.42,2.1,2.1,14]],battery:[[.14,.86,12,4.1,'cm'],[.16,.34,4,8.1,'q3'],[.6,.84,4,8.1,'q3']]})
const radetzky=at(frigate,{L:63,B:12.6,battery:[[.15,.85,10,4.1,'cm'],[.18,.32,3,8.1,'q3'],[.62,.82,3,8.1,'q3']]})
const corvette=at(frigate,{L:53.4,B:11.6,deck:[[0,6.2]],paint:{...frigate.paint,band:[2.6,4.2,white]},funnels:[[.42,1.8,1.8,11.5]],masts:rig(53,38,[.2,.92],[.5,1],[.8,.8]),battery:[[.16,.84,8,2.6,'cm']],boats:[.5,.7,7.4]})
const paddleaviso={old:1,L:62.8,B:9.4,paint:{hull:[.02,.02,.022],grey:[.05,.05,.052],deck:[.36,.27,.16]},deck:[[0,5]],guns:[],single:[[.14,5.2,0,'q4'],[.88,5.2,180,'q4']],funnels:[[.4,2,2,13],[.55,2,2,13]],masts:rig(62,30,[.22,1],[.74,.95]),paddles:[.475,9,7.4],boats:[.6,.7,6.2]}
const cannonboat={old:1,L:43.3,B:7,paint:paddleaviso.paint,deck:[[0,3.4]],guns:[],single:[[.16,3.5,0,'q4'],[.62,3.5,180,'q4'],[.84,3.5,180,'q4']],funnels:[[.46,1.4,1.4,8.6]],masts:rig(43,22,[.22,1],[.52,1.05],[.8,.85]),boats:[.55,.7,4.4],small:1}
const twodecker=at(frigate,{L:77.7,B:16.3,deck:[[0,10.8]],paint:{...frigate.paint,band:[3.3,5.1,white]},funnels:[[.4,2.4,2.4,17]],masts:rig(78,56,[.18,.92],[.5,1],[.8,.78]),battery:[[.12,.88,16,3.3,'cm'],[.12,.88,16,6.9,'cm'],[.16,.34,5,10.9,'q3'],[.6,.86,6,10.9,'q3']],boats:[.44,.7,12.4]})
// Austrian ironclads were black, each with a funnel of another colour. The Italians were painted light grey.
const austrian=funnel=>({hull:[.016,.016,.018],grey:[.04,.04,.042],deck:[.36,.27,.16],funnel}),italian={hull:[.27,.285,.29],grey:[.25,.265,.27],deck:[.36,.27,.16],funnel:[.22,.2,.17]}
const ferdinand={old:1,L:83.8,B:16,ram:1,paint:austrian([.5,.47,.4]),deck:[[0,6.6]],guns:[],funnels:[[.42,2.6,2.6,15]],masts:rig(84,34,[.2,.95],[.52,1],[.82,.8]),battery:[[.28,.76,8,2.7,'cm']],single:[[.1,6.7,0,'q4'],[.91,6.7,180,'q4']],boats:[.5,.7,8]}
const kaisermax=at(ferdinand,{L:70.8,B:13.8,deck:[[0,6.2]],masts:rig(71,38,[.2,.95],[.52,1],[.82,.8]),battery:[[.2,.8,11,2.6,'cm']]})
const drache=at(kaisermax,{L:70.1,B:13.9,battery:[[.2,.8,10,2.6,'cm']]})
const reditalia={old:1,L:99.6,B:16.8,ram:1,paint:italian,deck:[[0,7]],guns:[],funnels:[[.36,2.6,2.6,16],[.46,2.6,2.6,16]],masts:rig(100,46,[.2,.95],[.55,1],[.82,.8]),battery:[[.18,.84,13,2.9,'cm']],single:[[.1,7.1,0,'s6'],[.92,7.1,180,'s6']],boats:[.58,.76,8.4]}
const mariapia=at(reditalia,{L:81.2,B:15.2,funnels:[[.44,3,2.8,16]],masts:rig(81,42,[.2,.95],[.55,1],[.82,.8]),battery:[[.2,.82,11,2.8,'cm']]})
const palestro=at(mariapia,{L:64.8,B:12.9,deck:[[0,6]],funnels:[[.45,2.2,2.2,13]],masts:rig(65,34,[.2,.95],[.55,1],[.82,.8]),battery:[[.42,.6,2,2.4,'cm']],single:[[.12,6.1,0,'s6'],[.9,6.1,180,'s6']]})
const affondatore={old:1,L:93.9,B:12.2,ram:4,paint:italian,deck:[[0,4.2]],guns:[[.22,0,4.5,0,'arm300'],[.78,0,4.5,180,'arm300']],funnels:[[.44,2.4,2.4,13],[.53,2.4,2.4,13]],masts:[[.34,24,'p',12],[.66,24,'p',12]],houses:[[.38,.6,5,4.2,2.4]],bridge:[.37,6.6,1],boats:[.56,.66,6.8]}
const terribile=at(mariapia,{L:65.8,B:14.4,deck:[[0,6]],funnels:[[.45,2.4,2.4,14]],masts:rig(66,36,[.2,.95],[.55,1],[.82,.8]),battery:[[.26,.76,8,2.4,'cm']]})

// 1914, off South America
const goodhope={L:162.6,B:21.7,deck:[[0,9.6],[.74,7]],ram:1,guns:[[.175,0,10.6,0,'n1'],[.83,0,8.2,180,'n1']],funnels:[.335,.42,.505,.59].map(f=>[f,4.4,3.6,27]),masts:[[.265,48,'p',26],[.71,46,'p',24]],
  houses:[[.25,.69,8,9.6,2.6],[.25,.29,7.6,12.2,3]],bridge:[.258,13,2],battery:[[.255,.33,2,3.9,'c6'],[.255,.33,2,7,'c6'],[.62,.69,2,3.9,'c6'],[.62,.69,2,7,'c6'],[.38,.57,4,9.8,'q3']],boats:[.36,.6,13.2],nets:1}
const monmouth=at(goodhope,{L:141.3,B:20.1,guns:[[.18,0,10.2,0,'s62'],[.82,0,7.8,180,'s62']],deck:[[0,9.2],[.74,6.6]],funnels:[.35,.455,.56].map(f=>[f,4.8,3.6,25.5]),masts:[[.275,46,'p',25],[.7,44,'p',23]],
  houses:[[.26,.67,8,9.2,2.6],[.26,.3,7.4,11.8,3]],bridge:[.268,12.6,2],battery:[[.27,.34,2,3.7,'c6'],[.27,.28,1,6.6,'c6'],[.62,.69,2,3.7,'c6'],[.68,.69,1,6.6,'c6'],[.4,.56,3,9.4,'q3']],boats:[.37,.58,12.8]})
const scharnhorst={L:144.6,B:21.6,german:1,ram:1,deck:[[0,9],[.74,6.6]],guns:[[.195,0,10,0,'g21'],[.8,0,8,180,'g21']],funnels:[.335,.42,.505,.59].map(f=>[f,3.8,3.6,24]),masts:[[.275,42,'h',24],[.71,42,'p',23]],
  houses:[[.25,.68,11,9,2.6],[.25,.3,8.4,11.6,2.8]],bridge:[.262,14,1],battery:[[.36,.62,2,7,'k21'],[.34,.64,3,3.8,'c6'],[.38,.6,4,9.2,'q3']],boats:[.38,.6,12],cranes:[[.46,1],[.46,-1]],nets:1}
const glasgow={L:138.1,B:14.3,deck:[[0,7],[.2,4.6]],guns:[],funnels:[[.33,3.2,2.6,20],[.42,4,2.6,20],[.515,4,2.6,20],[.6,3.2,2.6,20]],masts:[[.265,42,'p',22],[.72,38,'p',0]],houses:[[.17,.29,6,7,2.6],[.69,.74,4.6,4.6,2.6]],bridge:[.245,9.6,2],
  battery:[[.3,.68,5,4.8,'q4']],single:[[.13,7.2,0,'s6'],[.87,4.8,180,'s6']],boats:[.36,.58,7.4]}
const otranto={L:163,B:19.5,deck:[[0,11.4],[.14,8.8],[.84,11]],guns:[],funnels:[[.42,5,4,27],[.57,5,4,27]],masts:[[.17,44,'p',26],[.8,42,'p',0]],houses:[[.24,.77,16,8.8,2.7],[.25,.75,15,11.5,2.7],[.27,.72,13,14.2,2.6]],bridge:[.275,16.8,1],
  single:[[.1,11.5,0,'q4'],[.91,11.1,180,'q4']],battery:[[.17,.21,1,8.9,'q4'],[.8,.81,1,8.9,'q4']],boats:[.34,.68,17]}
// 1939, River Plate
const exeter={L:175.3,B:17.7,deck:[[0,9.4],[.62,6.8]],guns:[[.17,0,10.2,0,'e8'],[.245,0,12.8,0,'e8'],[.79,0,8.2,180,'e8']],funnels:[[.41,5.4,3.8,22],[.515,4.2,3.4,22]],masts:[[.36,40,'t',0],[.635,36,'t',0]],
  houses:[[.29,.6,8.4,9.4,2.8],[.29,.345,8.6,12.2,3],[.295,.34,8,15.2,3],[.3,.33,6.6,18.2,2.8],[.64,.73,6,6.8,3.4]],battery:[[.44,.5,2,9.6,'q4']],boats:[.54,.6,10.4],cranes:[[.56,1]],tubes:[.63]}
const ajax={L:169,B:17,deck:[[0,8.8],[.64,6.2]],guns:[[.16,0,9.6,0,'l6'],[.225,0,12.2,0,'l6'],[.745,0,9.8,180,'l6'],[.82,0,7.4,180,'l6']],funnels:[[.445,8.4,4.4,22]],masts:[[.35,40,'t',0],[.61,38,'t',0]],
  houses:[[.27,.58,8,8.8,2.8],[.275,.33,8.4,11.6,3],[.28,.325,7.8,14.6,3],[.285,.315,6.4,17.6,2.8],[.65,.72,6,6.2,3.6]],battery:[[.49,.55,2,9,'q4']],boats:[.38,.42,10.4],cranes:[[.57,1]],tubes:[.6]}

export const steel2={goodhope,monmouth,scharnhorst,glasgow,otranto,spee,scheer34:scheer,deutschland33:deutschland,exeter,ajax,screwfrigate:frigate,jylland,juel,radetzky,screwcorvette:corvette,paddleaviso,cannonboat,twodecker,ferdinand,habsburg:at(ferdinand,{paint:austrian([.35,.05,.035])}),kaisermax:at(kaisermax,{paint:austrian([.5,.32,.05])}),juan:at(kaisermax,{paint:austrian([.05,.12,.32])}),
  eugen:at(kaisermax,{paint:austrian([.06,.22,.08])}),drache:at(drache,{paint:austrian([.34,.31,.27])}),salamander:at(drache,{paint:austrian([.3,.14,.04])}),reditalia,mariapia,carignano:at(mariapia,{L:75.8,B:15.1}),palestro,affondatore,terribile,
  mikasa,shikishima,fuji,nisshin,kasuga,asama,izumo,yakumo,azuma,chitose,naniwa,niitaka,destroyer,borodino,oslyabya,sissoi,navarin,nakhimov,nikolai,ushakov,apraxin,oleg,aurora,donskoi,monomakh,izumrud,svetlana,steamer,
  kamchatka:at(steamer,{L:85,B:15.2,deck:[[0,8],[.2,6],[.84,7.6]],funnels:[[.48,4,3.2,20]],masts:[[.22,34,'p',0],[.72,34,'p',0]],houses:[[.34,.62,10,6,5]],bridge:[.37,11,1],boats:[.42,.58,11.4]}),
  ruDestroyer:at(destroyer,{L:64,B:6.4,paint:russia})}
export const gunTypes2={...germanGuns,s62:[5.4,5,2.4,2,4.8,.18,130],g21:[7.4,6.4,2.6,2,6.6,.28,130],k21:[3.4,3.4,2.4,1,6,.28,70],t28:[10.8,10.4,3,3,11,.4,140],k15:[3.2,3.2,2.4,1,5.6,.2,120],e8:[7,6.4,2.6,2,7.4,.28,140],l6:[5.4,5.4,2.4,2,5.4,.2,140],u10:[7,7,2.6,2,2.6,.34,140],arm300:[7,7,2.6,1,2.6,.31,140],n6:[5.4,4.8,2.3,2,5.2,.17,120],cm:[1.4,1.4,1.2,1,1.8,.3,40]}
