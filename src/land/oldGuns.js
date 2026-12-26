import {looks} from './greatGuns.js'

// Guns from about 1430 to 1900 with a form of their own. All measures in metres, the calibre is the first number of each barrel. What is estimated is named in docs/armies.md.
const {iron,steel,bronze,old,black,oak,dark,stone,rope,earth}=looks,brass=['#b08d45','metal'],bamboo=['#c2a25f','wood'],paper=['#cbb892','cloth']

export const oldGuns={
  'be-dulle-griet':({k,p})=>{
    const {at,box,ring}=k,cal=.64,L=5.01,b=-2.5,red=['#7c2a22','iron']
    at([0,1.28,0],[0,0,.03],()=>{
      // The narrow chamber for the powder is screwed into the barrel, which is built of 32 staves and rings
      p.barrel([[b,0],[b,.3],[b+.1,.36],[b+.24,.36],[b+.26,.27],[b+1.28,.27],[b+1.3,.36],[b+1.42,.36],[b+1.5,.46],[b+1.6,.5],[L+b-.26,.46],[L+b-.24,.52],[L+b-.06,.52],[L+b,.49]],cal,red,56)
      for(let i=0;i<8;i++)ring([b+.36+i*.12,0,0],.27,.026,red,[0,Math.PI/2,0],40);for(let i=0;i<26;i++)ring([b+1.68+i*.12,0,0],.503-i*.0016,.024,red,[0,Math.PI/2,0],56)
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2;box([b+.17,Math.cos(a)*.37,Math.sin(a)*.37],[.1,.07,.08],red,[a,0,0])}
    })
    // Three blocks of stone carry it, as on its square in Ghent today
    for(const [x,h] of [[-1.7,.86],[.2,.72],[1.9,.74]]){box([x,h/2,0],[.5,h,1],['#8f8c84','paint']);for(const s of [-1,1])box([x,h+.09,s*.42],[.5,.22,.18],['#8f8c84','paint'])}
    p.pile(1.2,1.5,cal*.48,stone,2);return .8
  },
  'fr-ribaudequin':({k,p})=>{
    const {at,box,bar,ring}=k,R=.5
    for(const s of [-1,1]){p.wheel([0,R,s*.72],R,oak,{n:10,s,rim:.05,hub:.09});bar([-.2,.62,s*.32],[-1.9,.5,s*.26],.04,oak)}
    bar([0,R,-.82],[0,R,.82],.045,oak);box([-.05,.68,0],[1.05,.1,1.12],oak);box([-1.75,.5,0],[.08,.08,.66],oak)
    // Twelve small barrels side by side, touched off together
    at([0,.79,0],[0,0,.08],()=>{for(let i=0;i<12;i++)at([.12,0,-.495+i*.09],[],()=>{p.barrel([[-.36,0],[-.36,.022],[-.3,.024],[.27,.017],[.275,.021],[.305,.021]],.017,iron,16);for(const x of [-.2,.05])ring([x,0,0],.021,.005,iron,[0,Math.PI/2,0],14)});for(const x of [-.02,.24])box([x,.03,0],[.05,.02,1.1],iron);box([-.3,.0,0],[.06,.09,1.1],oak)})
    // A shield of planks with spikes in front
    for(let i=0;i<7;i++)if(i!==9)box([.62,.62,-.6+i*.2],[.04,.34,.19],dark);for(let i=0;i<7;i++)box([.56,1.18,-.6+i*.2],[.04,.42,.19],dark,[0,0,.12]);for(const s of [-1,1])for(const y of [.62,1.15])bar([.5,y-.05,s*.45],[1.05,y+.02,s*.5],.018,iron,.003,8);for(const s of [-1,1])bar([.3,.7,s*.62],[.56,1.3,s*.62],.03,oak)
    return 1.9
  },
  'kr-cheonja':({k,p})=>{
    const {at,box,bar,ring}=k,b=-.62,L=1.31
    at([0,.48,0],[0,0,.06],()=>{
      p.barrel([[b,0],[b,.07],[b+.03,.1],[b+.28,.105],[b+.3,.09],[L+b-.05,.088],[L+b-.045,.11],[L+b,.11]],.128,old)
      for(const x of [.05,.16,.28,.42,.56,.7,.85,1.02])ring([b+x,0,0],x<.3?.105:.092,.012,old,[0,Math.PI/2,0],36)
      for(const x of [b+.4,b+.9])k.tube([[x-.06,.08,0],[x-.05,.16,0],[x+.05,.16,0],[x+.06,.08,0]],[.012,.012,.012,.012],old,{n:8})
      // The great arrow with iron fins that it could shoot
      bar([.4,0,0],[1.35,0,0],.05,oak,.045,18);k.loft([[1.35,.05],[1.4,.075],[1.62,.004]].map(([x,w])=>[[x,0,-w],[x,w,0],[x,0,w],[x,-w,0]]),iron);for(const a of [.52,2.62,4.71])at([.86,0,0],[a,0,0],()=>box([0,.1,0],[.28,.12,.012],iron))
    })
    // A cart with four small wheels, as on a deck
    for(const s of [-1,1]){p.plate([[.5,.17],[.5,.4],[.3,.52],[-.35,.46],[-.75,.36],[-.75,.17]],s*.17,.07,oak);for(const x of [.32,-.55])p.wheel([x,.15,s*.27],.15,dark,{n:4,s,rim:.05,hub:.05})}for(const x of [.32,-.55])bar([x,.15,-.3],[x,.15,.3],.03,iron);for(const x of [.42,-.65])box([x,.27,0],[.09,.12,.3],oak)
    p.pile(-.1,.55,.062,iron,3);return 2.7
  },
  'in-malik':({k,p})=>{
    const {at,box,ball,ring,loft}=k,cal=.7,b=-2.3,L=4.45
    at([0,1.35,0],[0,0,.04],()=>{
      p.barrel([[b,0],[b,.5],[b+.04,.6],[b+.16,.6],[b+.2,.55],[b+1.5,.56],[b+1.54,.62],[b+1.64,.62],[b+1.7,.57],[b+3.1,.6],[b+3.14,.66],[b+3.26,.66],[b+3.3,.62],[L+b-.2,.7],[L+b-.04,.75],[L+b,.72]],cal,old,60)
      for(const x of [.7,1.1,2.1,2.6])ring([b+x,0,0],.56+x*.012,.02,old,[0,Math.PI/2,0],56)
      // The muzzle is the open jaws of a beast that crushes an elephant
      for(const s of [-1,1]){ball([L+b-.42,.5,s*.42],[.2,.13,.1],old,{n:16});ball([L+b-.3,.56,s*.44],.045,black,{n:12});loft([[L+b-.75,.02],[L+b-.6,.2],[L+b-.52,.05]].map(([x,h])=>[[x,.6,s*.3-.05],[x,.6+h,s*.36],[x,.6,s*.3+.05],[x,.52,s*.3]]),old);for(let i=0;i<5;i++){const a=.5+i*.42;ball([L+b+.0,Math.cos(a)*.56,s*Math.sin(a)*.56],[.09,.05,.05],['#cfc6ac','paint'],{n:8})}}
      for(const s of [-1,1])for(const x of [b+.9,b+2.9])k.tube([[x-.12,.42,s*.4],[x-.1,.56,s*.56],[x+.1,.56,s*.56],[x+.12,.42,s*.4]],[.035,.035,.035,.035],old,{n:8})
    })
    for(const [x,h] of [[-1.5,.66],[.9,.72]]){box([x,h/2,0],[.7,h,1.3],earth);for(const s of [-1,1])box([x,h+.14,s*.52],[.7,.3,.26],earth)}
    p.pile(.9,1.75,.33,stone,2);return .85
  },
  'jp-kunikuzushi':({k,p})=>{
    const {at,box,bar,ring}=k,b=-1.2,L=2.4
    at([0,1.02,0],[0,0,.05],()=>{
      // A trough behind takes the loose chamber with the powder; a wedge holds it
      p.barrel([[b+.75,0],[b+.75,.1],[b+.8,.115],[b+.95,.115],[b+1,.095],[b+1.6,.082],[b+1.62,.095],[b+1.68,.095],[b+1.7,.078],[L+b-.12,.066],[L+b-.1,.085],[L+b,.085]],.07,bronze)
      box([b+.42,-.075,0],[.68,.05,.2],bronze);for(const s of [-1,1])box([b+.42,-.01,s*.09],[.68,.13,.03],bronze);box([b+.06,0,0],[.06,.2,.21],bronze);bar([b+.06,0,0],[b-.45,-.06,0],.03,bronze,.022)
      bar([b+.2,.0,0],[b+.74,.0,0],.062,bronze,.05,24);k.tube([[b+.3,.05,0],[b+.32,.15,0],[b+.48,.15,0],[b+.5,.05,0]],[.013,.013,.013,.013],bronze,{n:8});box([b+.14,.01,0],[.05,.04,.34],iron)
      bar([b+1.05,0,-.15],[b+1.05,0,.15],.035,bronze,.035,16)
    })
    for(const s of [-1,1])bar([-.15,1,s*.13],[-.15,.72,s*.05],.024,iron);bar([-.15,.75,0],[-.15,.5,0],.03,iron)
    // Its fork stands in a trestle of beams
    box([-.15,.48,0],[.3,.2,.3],oak);for(const x of [-1,1])for(const s of [-1,1])bar([-.15+x*.06,.48,s*.08],[-.15+x*.5,.04,s*.42],.045,oak);for(const s of [-1,1])box([-.15,.05,s*.42],[1.3,.09,.1],oak);for(const x of [-.65,.35])box([x,.05,0],[.1,.08,.86],oak)
    for(const i of [0,1])at([.55+i*.22,0,.55],[],()=>bar([0,.07,-.25],[0,.07,.27],.06,bronze,.05,20));p.pile(-.6,.7,.034,iron,3);return 1.75
  },
  'jp-osaka':({k,p})=>{
    const {at,box,bar,ring}=k,b=-1.4,L=3,iron2=['#3a3532','iron'],straw=['#c9ae68','fur']
    at([0,.92,0],[0,0,.1],()=>{
      p.barrel([[b-.06,0],[b-.05,.1],[b,.17],[b+.25,.17],[b+.27,.155],[b+1.2,.145],[b+1.22,.16],[b+1.3,.16],[b+1.32,.14],[L+b-.14,.115],[L+b-.1,.145],[L+b,.145]],.112,iron2)
      for(const x of [.5,.85,1.7,2.2])ring([b+x,0,0],.15-x*.008,.008,brass,[0,Math.PI/2,0],40);box([b+.3,.17,0],[.1,.03,.06],brass);box([L+b-.2,.13,0],[.03,.05,.02],brass);box([b+.18,.175,.06],[.07,.02,.07],iron)
    })
    // Rice bales carry the barrel
    const bale=(x,y,z,t=0)=>at([x,y,z],[0,t,0],()=>{bar([0,0,-.42],[0,0,.42],.2,straw,.2,20);for(const q of [-.3,-.1,.1,.3])ring([0,0,q],.202,.014,rope,[],20);for(const s of [-1,1])bar([0,0,s*.42],[0,0,s*.47],.17,rope,.1,14)})
    for(const x of [-.95,.55]){for(const d of [-.21,.21])bale(x+d,.2,0);bale(x-(.02),.54,0)}
    for(const s of [-1,1])for(const x of [-1.25,.88])bar([x,0,s*.5],[x,.75,s*.5],.03,bamboo);p.pile(-.2,.85,.055,iron,3);return 1.6
  },
  'gb-mortar13':({k,p})=>{
    const {at,box,bar,tube}=k,cal=.33
    // A bed of oak bound with iron
    for(const s of [-1,1]){p.plate([[.95,0],[.95,.3],[.45,.56],[-.35,.56],[-.95,.34],[-.95,0]],s*.36,.24,oak);for(const x of [.7,0,-.7])box([x,.22,s*.485],[.08,.44,.02],iron);for(const x of [.75,-.75])tube([[x-.1,.16,s*.49],[x-.08,.15,s*.58],[x+.08,.15,s*.58],[x+.1,.16,s*.49]],[.02,.02,.02,.02],iron,{n:8,across:[0,1,0]});box([.02,.6,s*.36],[.42,.06,.25],iron)}
    box([-.05,.2,0],[1.7,.32,.5],oak);box([.62,.4,0],[.22,.2,.5],oak)
    at([0,.62,0],[0,0,.785],()=>{
      p.barrel([[-.3,0],[-.28,.12],[-.2,.19],[.1,.2],[.14,.24],[.3,.25],[.32,.27],[.38,.27],[.4,.24],[1,.22],[1.02,.25],[1.14,.26],[1.16,.24]],cal,bronze,48);bar([0,0,-.47],[0,0,.47],.11,bronze,.11,24)
      for(const s of [-1,1])tube([[.42,.22,s*.07],[.45,.34,s*.09],[.62,.34,s*.09],[.66,.21,s*.07]],[.025,.03,.03,.025],bronze,{n:10})
    })
    p.pile(.4,.95,cal*.49,iron,2);return 2
  },
  'in-zamzama':({k,p})=>{
    const {at,box,bar,ring,tube}=k,cal=.241,b=-1.95,L=4.38,R=.85
    at([0,1.32,0],[0,0,.03],()=>{
      p.barrel([[b-.28,0],[b-.25,.08],[b-.16,.1],[b-.06,.08],[b,.3],[b+.05,.33],[b+.18,.33],[b+.2,.3],[b+1.35,.285],[b+1.35,.31],[b+1.47,.31],[b+1.48,.27],[b+2.5,.25],[b+2.5,.275],[b+2.62,.275],[b+2.63,.24],[L+b-.3,.21],[L+b-.12,.27],[L+b,.27]],cal,bronze,52)
      for(const x of [.4,.7,1.05,1.7,2.1,3,3.5])ring([b+x,0,0],.302-x*.024,.012,bronze,[0,Math.PI/2,0],48);bar([0,0,-.46],[0,0,.46],.1,bronze,.1,22)
      for(const x of [-.55,.45])for(const s of [-1,1])tube([[x-.12,.24,s*.08],[x-.09,.37,s*.1],[x+.09,.37,s*.1],[x+.12,.24,s*.08]],[.026,.03,.03,.026],bronze,{n:9})
    })
    for(const s of [-1,1]){p.plate([[.75,1.0],[.7,1.3],[-.25,1.36],[-1.4,1.0],[-3.1,.36],[-3.25,.08],[-2.95,.06],[-1.3,.68],[.3,.92]],s*.4,.12,dark);p.wheel([0,R,s*.86],R,dark,{n:12,s,rim:.08,hub:.14});for(const x of [.4,-.6,-1.5])bar([x,x>-1?1.1:.85,s*.44],[x,x>-1?1.1:.85,s*.48],.035,iron)}
    bar([0,R,-1],[0,R,1],.06,iron);for(const x of [.5,-.9,-2,-3])box([x,x>0?1.1:x>-1?.98:x>-2.5?.62:.22,0],[.16,.16,.8],dark)
    p.pile(1,1.35,cal*.48,iron,3);return 1.05
  },
  'in-mysore':({k,p})=>{
    const {at,box,bar,turned,ring,loft}=k,cloth=['#7a4a2c','leather']
    const rocket=()=>{turned([[-.12,0],[-.12,.024],[-.115,.029],[.1,.029],[.125,.016],[.13,0]],iron,{n:22});bar([-1.65,.036,0],[.09,.036,0],.0085,bamboo,.012,10);for(let i=0;i<7;i++)ring([-1.5+i*.22,.036,0],.0115,.0022,bamboo,[0,Math.PI/2,0],10);for(const x of [-.08,-.01,.06])ring([x,.01,0],.034,.0045,cloth,[0,Math.PI/2,0],18)}
    // Launched from a rest pushed into the ground; more lie ready
    at([.28,.98,0],[0,0,.5],()=>k.flies(()=>{k.muzzle([.13,0,0],.05,'rocket');rocket()}));for(const s of [-1,1])bar([.12,0,s*.18],[.2,.93,s*.01],.012,bamboo);bar([-.42,0,0],[.16,.86,0],.012,bamboo);bar([.1,.93,-.05],[.3,.93,.05],.008,rope)
    for(let i=0;i<5;i++)at([.75,.03+(i>2?.055:0),.42+(i%3)*.085+(i>2?.04:0)],[],rocket);for(const x of [-.6,.3])box([x,.0,.52],[.05,.02,.4],oak)
    return 2.6
  },
  'gb-congreve':({k,p})=>{
    const {at,box,bar,turned,ring}=k,shell=['#4a4d4e','iron']
    const rocket=()=>{turned([[-.53,0],[-.53,.04],[-.52,.051],[.36,.051],[.38,.056],[.54,.03],[.6,.002],[.6,0]],shell,{n:26});for(const x of [-.45,-.12,.22]){ring([x,.012,0],.056,.007,iron,[0,Math.PI/2,0],20);box([x,.065,0],[.04,.03,.05],iron)}bar([-4.6,.074,0],[.24,.074,0],.016,oak,.019,12)}
    // A ladder on two legs gave the rocket its direction
    const a=.62,from=[-2.35,.1],to=[1.25,2.65];for(const s of [-1,1]){bar([from[0],from[1],s*.2],[to[0],to[1],s*.2],.032,oak);bar([to[0]-.05,to[1]-.08,s*.2],[1.9,0,s*.62],.036,oak);bar([.2,1.88,s*.2],[-.5,0,s*.7],.028,oak)}
    for(let i=0;i<9;i++){const f=(i+.5)/9;bar([from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f,-.2],[from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f,.2],.02,oak)}
    for(const x of [-1.6,.95])box([x,.1+(x+2.35)*.708+.06,0],[.12,.05,.16],iron,[0,0,a]);at([.72,2.38,0],[0,0,a],()=>k.flies(()=>{k.muzzle([.6,0,0],.1,'rocket');rocket()}))
    for(let i=0;i<3;i++)at([1.4,.06,1.15+i*.16],[],rocket);return .95
  },
  'us-rodman':({k,p})=>{
    const {at,box,bar,turned,ring}=k,cal=.381,H=2.15
    // Bed of stone with an iron track, the carriage of iron runs back on its rails
    turned([[0,3.1],[.3,3.1],[.32,3.05],[.32,0]],earth,{turn:[0,0,Math.PI/2],n:64});ring([0,.35,0],2.7,.05,steel,[Math.PI/2,0,0],64)
    for(const s of [-1,1]){p.plate([[2.75,.55],[2.75,.8],[-2.9,1.15],[-2.9,.6]],s*.62,.12,iron);for(const x of [2.5,-2.6])bar([x,.48,s*.45],[x,.48,s*.8],.16,iron,.16,24)}
    for(const x of [2.6,1.2,-.4,-2.7])box([x,.75-x*.05,0],[.2,.3,1.2],iron);for(let i=0;i<4;i++)box([-3.1-.02*i,1.05-i*.22,0],[.3,.04,1],iron)
    k.slides(.7,()=>{for(const s of [-1,1]){p.plate([[1.05,1.0],[.95,1.28],[.25,H+.08],[-.25,H+.08],[-1.35,1.45],[-1.5,1.13]],s*.6,.1,iron);p.rivets([.9,1.12,s*.66],[-1.35,1.25,s*.66],14);bar([0,H,s*.55],[0,H,s*.8],.19,iron,.19,24);p.wheel([.72,1.35,s*.8],.32,iron,{n:6,s,rim:.035,hub:.07})}
    at([0,H,0],[0,0,.07],()=>{p.barrel([[-2.02,0],[-2,.2],[-1.9,.42],[-1.7,.56],[-1.35,.62],[-.6,.62],[.2,.56],[1.1,.42],[1.9,.335],[2.7,.32],[2.78,.31]],cal,black,60);for(let i=0;i<5;i++)box([-1.86+i*.0,.0+(i-2)*.07,0],[.36,.02,.09],black)})})
    p.pile(1.9,3.6,cal*.49,iron,2);return .72
  },
  'gb-pompom':({k,p})=>{
    const {at,box,bar,turned,loft}=k,green=['#6a6d50','paint'],R=.62
    for(const s of [-1,1])p.wheel([0,R,s*.68],R,green,{n:12,s,rim:.045,hub:.09});bar([0,R,-.8],[0,R,.8],.04,iron);bar([-.05,R,0],[-1.95,.12,0],.06,green,.05,18);box([-1.95,.1,0],[.12,.26,.3],iron);bar([-1.6,.3,0],[-2.2,.42,0],.022,oak)
    turned([[0,.2],[.1,.2],[.14,.1],[.24,.1],[.24,0]],green,{centre:[0,R+.02,0],turn:[0,0,Math.PI/2],n:28});for(const s of [-1,1])box([0,1,s*.12],[.24,.34,.03],green)
    at([0,1.1,0],[0,0,.03],()=>{
      // A Maxim gun grown large: the jacket holds water, a belt of 25 rounds runs through
      p.barrel([[-.1,0],[-.1,.085],[.92,.085],[.95,.07],[.96,.035],[1.12,.032],[1.13,.045],[1.18,.045]],.037,brass,32,'burst');box([-.45,0,0],[.72,.24,.17],green);for(const s of [-1,1])bar([-.84,-.03,s*.05],[-.92,-.03,s*.05],.016,oak);box([-.82,-.03,0],[.03,.12,.16],iron);bar([-.55,.02,-.1],[-.55,.12,-.16],.014,iron)
      for(let i=0;i<9;i++){const y=-.02-Math.max(0,i-2)*.05,z=.11+Math.min(i,2)*.045+Math.max(0,i-2)*.012;bar([-.36,y,z],[-.24,y,z],.02,brass,.02,12);bar([-.24,y,z],[-.185,y,z],.018,steel,.006,12);box([-.31,y,z],[.05,.052,.05],['#b9ab84','cloth'])}
      bar([-.4,.12,0],[-.4,.2,0],.012,iron)
    })
    box([-.3,.58,.36],[.4,.26,.3],oak);loft([0,.012].map(d=>[[.3-d,.62,-.5],[.3-d,.62,.5],[.2-d,1.42,.5],[.2-d,1.42,.12],[.24-d,1.2,.12],[.24-d,1.2,-.12],[.2-d,1.42,-.12],[.2-d,1.42,-.5]]),green)
    return 1.65
  }
}
